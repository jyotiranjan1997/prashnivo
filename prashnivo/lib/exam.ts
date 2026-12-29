import "server-only";
import { randomInt } from "node:crypto";
import { ObjectId } from "mongodb";
import ga from "./bank/ga.json";
import it from "./bank/it.json";
import reasoning from "./bank/reasoning.json";
import maths from "./bank/maths.json";
import english from "./bank/english.json";
import type { BankName, Paper } from "./catalogue";
import { currentUser, guestId } from "./auth";
import { attempts } from "./db";
import { HttpError } from "./http";
import type { Attempt, BankQuestion, ExamAttempt, ExamResult, Question } from "./types";

const BANKS = { ga, it, reasoning, maths, english } as Record<BankName, BankQuestion[]>;
/** Extra seconds for the last save to arrive over a slow network. */
const GRACE = 15_000;

export function shuffle<T>(list: readonly T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffleOptions(q: BankQuestion, s: number): Question {
  const order = q.fixed ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i));
  return { t: q.t, q: q.q, o: order.map((i) => q.o[i]), a: order.indexOf(q.a), x: q.x, s };
}

export function drawPaper(paper: Paper): Question[] {
  return paper.sections.flatMap((sec, s) => {
    const pool = BANKS[sec.bank].filter((q) => !sec.national || !/odisha/i.test(q.t + q.q));
    return shuffle(pool).slice(0, sec.count).map((q) => shuffleOptions(q, s));
  });
}

export const paperFields = (p: Paper) => ({
  slug: p.slug,
  title: p.title,
  minutes: p.minutes,
  mark: p.mark,
  negative: p.negative,
  sectional: p.sectional,
  sections: p.sections.map(({ name, count, minutes }) => ({ name, count, ...(minutes ? { minutes } : {}) })),
});

export function newExam(
  p: Pick<ExamAttempt, "kind" | "slug" | "title" | "minutes" | "mark" | "negative" | "sections" | "questions"> & { sectional?: boolean },
  owner: { userId: ObjectId } | { guest: string },
  start: boolean,
): ExamAttempt {
  const now = new Date();
  return {
    ...p,
    _id: new ObjectId(),
    userId: "userId" in owner ? owner.userId : null,
    ...("guest" in owner ? { guest: owner.guest, expiresAt: new Date(now.getTime() + 86400_000) } : {}),
    sectional: !!p.sectional,
    answers: p.questions.map(() => null),
    status: start ? "running" : "ready",
    createdAt: now,
    ...(start ? { startedAt: now, endsAt: new Date(now.getTime() + p.minutes * 60_000) } : {}),
  };
}

/** Finds an attempt that belongs to this visitor. Anyone else gets "not found". */
export async function ownAttempt(id: string): Promise<Attempt | null> {
  if (!ObjectId.isValid(id)) return null;
  const _id = new ObjectId(id);
  const user = await currentUser();
  const c = await attempts();
  if (user) {
    const mine = await c.findOne({ _id, userId: user._id });
    if (mine) return mine;
  }
  const guest = await guestId();
  return guest ? c.findOne({ _id, guest, userId: null }) : null;
}

export async function needExam(id: string) {
  const a = await ownAttempt(id);
  if (!a || a.kind === "interview") throw new HttpError(404, "This test was not found.");
  return a;
}

/** Sections with their own time open one after another. Returns the open and close time of each. */
export function sectionWindows(a: Pick<ExamAttempt, "sections" | "startedAt">) {
  let t = a.startedAt!.getTime();
  return a.sections.map((s) => {
    const from = t;
    t += (s.minutes ?? 0) * 60_000;
    return { from, to: t };
  });
}

/** Merges the answers sent by the browser. Changes that come too late are ignored. */
export function mergeAnswers(a: ExamAttempt, sent: unknown, now = Date.now()) {
  if (!Array.isArray(sent) || now > a.endsAt!.getTime() + GRACE) return a.answers;
  const windows = a.sectional ? sectionWindows(a) : null;
  return a.questions.map((q, i) => {
    const v = sent[i];
    const valid = v === null || (Number.isInteger(v) && v >= 0 && v < q.o.length);
    if (!valid) return a.answers[i];
    if (windows && (now < windows[q.s].from || now > windows[q.s].to + GRACE)) return a.answers[i];
    return v as number | null;
  });
}

const round = (n: number) => Math.round(n * 100) / 100;

export function grade(a: Pick<ExamAttempt, "questions" | "sections" | "mark" | "negative">, answers: (number | null)[]): ExamResult {
  let correct = 0;
  let wrong = 0;
  const sections = a.sections.map((s) => ({ name: s.name, score: 0, max: 0, correct: 0, total: 0 }));
  const topics = new Map<string, { topic: string; correct: number; total: number }>();
  a.questions.forEach((q, i) => {
    const sec = sections[q.s];
    const top = topics.get(q.t) ?? { topic: q.t, correct: 0, total: 0 };
    topics.set(q.t, top);
    sec.total++;
    top.total++;
    sec.max += a.mark;
    if (answers[i] === null) return;
    if (answers[i] === q.a) {
      correct++;
      sec.correct++;
      top.correct++;
      sec.score += a.mark;
    } else {
      wrong++;
      sec.score -= a.negative;
    }
  });
  const max = a.questions.length * a.mark;
  const score = round(correct * a.mark - wrong * a.negative);
  return {
    score,
    max,
    percent: Math.max(0, Math.round((score / max) * 100)),
    correct,
    wrong,
    skipped: a.questions.length - correct - wrong,
    sections: sections.map((s) => ({ ...s, score: round(s.score) })),
    topics: [...topics.values()].sort((x, y) => x.correct / x.total - y.correct / y.total || y.total - x.total),
  };
}

export async function submitExam(a: ExamAttempt, answers = a.answers) {
  if (a.status !== "running") return a;
  const result = grade(a, answers);
  const submittedAt = new Date(Math.min(Date.now(), a.endsAt!.getTime()));
  const set = { status: "submitted" as const, answers, result, percent: result.percent, submittedAt };
  const done = await (await attempts()).findOneAndUpdate(
    { _id: a._id, status: "running" },
    { $set: set },
    { returnDocument: "after" },
  );
  return (done ?? (await (await attempts()).findOne({ _id: a._id }))) as ExamAttempt;
}

/** Submits a test whose time ended while the page was closed. */
export async function settle(a: ExamAttempt) {
  return a.status === "running" && Date.now() > a.endsAt!.getTime() + GRACE ? submitExam(a) : a;
}

export async function settleAll(userId: ObjectId) {
  const late = await (await attempts())
    .find({ userId, status: "running", endsAt: { $lt: new Date(Date.now() - GRACE) } })
    .toArray();
  await Promise.all(late.map((a) => submitExam(a as ExamAttempt)));
}
