import { needUser } from "@/lib/auth";
import { attempts } from "@/lib/db";
import { ownAttempt } from "@/lib/exam";
import { api, body, HttpError, text } from "@/lib/http";
import { nextTurn, scoreInterview } from "@/lib/interview";
import type { InterviewAttempt } from "@/lib/types";

export const maxDuration = 120;

/** answer: saves one answer and returns the next question. finish: ends early. score: tries the scoring again. */
export const POST = api(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  await needUser();
  const { id } = await params;
  const a = await ownAttempt(id);
  if (!a || a.kind !== "interview") throw new HttpError(404, "This interview was not found.");
  const b = await body(req);
  const c = await attempts();
  if (a.status === "submitted") return { done: true };

  if (a.status === "running") {
    if (b.action === "finish") {
      if (!a.turns.some((t) => t.a)) throw new HttpError(400, "Answer at least one question before you finish.");
      const turns = a.turns.filter((t) => t.a !== null);
      await c.updateOne({ _id: a._id, status: "running" }, { $set: { turns, status: "scoring" } });
    } else if (b.action === "answer") {
      const i = a.turns.length - 1;
      // A second click or an old tab must not answer the wrong question.
      if (b.index !== i) throw new HttpError(409, "This question was already answered. Please reload the page.");
      const turns = a.turns.map((t, k) => (k === i ? { ...t, a: text(b.answer, 4000) } : t));
      const last = turns.length >= a.plan.length;
      const next = last ? null : await nextTurn(a, turns);
      const saved = await c.updateOne(
        { _id: a._id, status: "running", turns: { $size: i + 1 }, [`turns.${i}.a`]: null },
        { $set: { turns: next ? [...turns, next] : turns, ...(last ? { status: "scoring" } : {}) } },
      );
      if (!saved.modifiedCount) throw new HttpError(409, "This question was already answered. Please reload the page.");
      if (next) return { next: { say: next.say, q: next.q } };
    } else throw new HttpError(400, "The request was not valid.");
  }
  const ready = (await c.findOne({ _id: a._id })) as InterviewAttempt;
  if (ready.status === "scoring") await scoreInterview(ready);
  return { done: true };
});
