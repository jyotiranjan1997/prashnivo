import "server-only";
import { ObjectId } from "mongodb";
import { askJson, DATA_RULE, list, obj, str } from "./ai";
import { attempts } from "./db";
import type { InterviewAttempt, PlannedQuestion, Report, Turn, User } from "./types";

export function newInterview(user: User, p: { slug: string; title: string; brief: string; plan: PlannedQuestion[] }): InterviewAttempt {
  return {
    slug: p.slug,
    title: p.title,
    brief: p.brief,
    plan: p.plan,
    _id: new ObjectId(),
    userId: user._id,
    kind: "interview",
    status: "running",
    createdAt: new Date(),
    turns: [{ q: p.plan[0].q, a: null }],
  };
}

const transcript = (turns: Turn[]) =>
  turns.map((t, i) => `Question ${i + 1}: ${t.q}\nCandidate's answer ${i + 1}: ${t.a || "(no answer)"}`).join("\n\n");

/** The next question reacts to the last answer. If the AI fails, the planned question is asked. */
export async function nextTurn(a: InterviewAttempt, turns: Turn[]): Promise<Turn> {
  const planned = a.plan[turns.length];
  try {
    return await askJson(
      {
        system: `You are the interviewer in a mock interview. Setting: ${a.brief}
Return only JSON: {"say": "one short neutral remark on the last answer, at most 15 words, with no praise, score or correction", "question": "your next question, one or two spoken sentences"}
You may ask a follow-up if the last answer was vague, wrong or interesting. Otherwise ask the planned question. Never ask two follow-ups in a row, and never repeat a question. Never ask about religion, caste, marriage or party politics.
${DATA_RULE}`,
        messages: [{ role: "user", text: `${transcript(turns)}\n\nPlanned next question: ${planned.q}` }],
      },
      (data) => {
        const q = str(obj(data).question, 700);
        if (!q) throw new Error("no question");
        return { say: str(obj(data).say, 200), q, a: null };
      },
    );
  } catch {
    return { q: planned.q, a: null };
  }
}

export async function scoreInterview(a: InterviewAttempt) {
  const report = await askJson<Report>(
    {
      system: `You are a fair and strict senior interviewer in India. Assess this mock interview. Setting: ${a.brief}
Return only JSON: {"summary": "2 or 3 sentences to the candidate", "strengths": ["..."], "improve": ["..."], "items": [{"score": 0, "feedback": "...", "better": "..."}]}
- "items" has exactly ${a.turns.length} entries, in the order of the questions.
- "score" is a whole number from 0 to 10: 0 for no answer or an irrelevant one, 5 for a basic correct answer, 8 or more only for an accurate, structured and specific answer.
- "feedback" says what was good, wrong or missing, in 1 to 3 sentences.
- "better" is a model answer the candidate could speak, in 3 to 6 sentences.
- Give 2 or 3 strengths (fewer if there are none) and 2 to 4 things to improve. Speak to the candidate as "you". Use plain text.
- ${DATA_RULE}`,
      messages: [
        {
          role: "user",
          text: `Notes on the planned questions:\n${a.plan.map((p) => `- ${p.q} Good answers cover: ${p.points}`).join("\n")}\n\nInterview:\n${transcript(a.turns)}`,
        },
      ],
    },
    (data) => {
      const items = list(obj(data).items).map((r, i) => {
        const score = Number(obj(r).score);
        if (!Number.isFinite(score)) throw new Error("bad score");
        return {
          score: a.turns[i]?.a ? Math.min(10, Math.max(0, Math.round(score))) : 0,
          feedback: str(obj(r).feedback, 1500),
          better: str(obj(r).better, 2500),
        };
      });
      if (items.length !== a.turns.length) throw new Error("wrong number of items");
      return {
        items,
        score: Math.round((items.reduce((n, i) => n + i.score, 0) / items.length) * 10),
        summary: str(obj(data).summary, 1500),
        strengths: list(obj(data).strengths).map((s) => str(s, 400)).filter(Boolean).slice(0, 4),
        improve: list(obj(data).improve).map((s) => str(s, 400)).filter(Boolean).slice(0, 5),
      };
    },
  );
  await (await attempts()).updateOne(
    { _id: a._id, status: "scoring" },
    { $set: { status: "submitted", report, percent: report.score, submittedAt: new Date() } },
  );
}
