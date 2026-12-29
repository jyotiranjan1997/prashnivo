import "server-only";
import { askJson, DATA_RULE, list, obj, str } from "./ai";
import { HttpError } from "./http";
import { shuffle } from "./exam";
import { INTERVIEW_LENGTH } from "./catalogue";
import type { PlannedQuestion, Question } from "./types";

const BATCH = 25;
const key = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Keeps only well-formed questions: four different options and one valid answer. */
function readQuestions(data: unknown) {
  const title = str(obj(data).title, 70);
  const questions = list(obj(data).questions).flatMap((item): Question[] => {
    const r = obj(item);
    const q = str(r.question, 1500);
    const options = list(r.options).map((o) => str(typeof o === "number" ? String(o) : o, 300));
    const answer = Number(r.answer);
    const fine =
      q && options.length === 4 && options.every(Boolean) && new Set(options).size === 4 && Number.isInteger(answer) && answer >= 0 && answer < 4;
    if (!fine) return [];
    // The AI often puts the right option in the same place, so mix them,
    // unless the options refer to each other.
    const keep = options.some((o) => /\b(above|both|neither|only)\b/i.test(o));
    const order = keep ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]);
    return [{ t: str(r.topic, 40) || "General", q, o: order.map((i) => options[i]), a: order.indexOf(answer), x: str(r.explanation, 900), s: 0 }];
  });
  if (!questions.length) throw new Error("no usable questions");
  return { title, questions };
}

export async function makeQuestions(details: string, count: number, pdf?: Uint8Array) {
  const system = `You write multiple-choice mock tests for students in India who prepare for government and IT job exams.
Return only JSON: {"title": "short test name, at most 6 words", "questions": [{"topic": "short topic", "question": "...", "options": ["...", "...", "...", "..."], "answer": 0, "explanation": "..."}]}
Rules:
- "answer" is the index (0 to 3) of the only correct option. Solve each question fully before you choose it, and check every calculation.
- The four options must all be different, plausible and without A/B/C/D labels.
- The explanation says in one to three short sentences why the answer is right.
- Match the level, language, topics and style that the student asks for. If a PDF is given, use its questions and its syllabus as the model: reuse its good questions and add similar new ones.
- Do not write questions that need a picture. Do not ask about recent events unless they are in the student's material.
- Use plain text, not Markdown or LaTeX.
- ${DATA_RULE}`;
  const found: Question[] = [];
  const seen = new Set<string>();
  let title = "";
  for (let call = 0; call < 4 && found.length < count; call++) {
    const need = Math.min(BATCH, count - found.length);
    const avoid = found.length ? `\n\nAlready used, so do not repeat:\n${found.map((q) => `- ${q.q.slice(0, 90)}`).join("\n")}` : "";
    try {
      const got = await askJson(
        { system, pdf, messages: [{ role: "user", text: `Write exactly ${need} questions.\n\nStudent's details:\n${details || "Use the PDF."}${avoid}` }] },
        readQuestions,
      );
      title ||= got.title;
      for (const q of got.questions) {
        if (found.length < count && !seen.has(key(q.q))) {
          seen.add(key(q.q));
          found.push(q);
        }
      }
    } catch (e) {
      // Later rounds only top up the paper, so one failure there is not fatal.
      if (!found.length) throw e;
      break;
    }
  }
  if (found.length < count * 0.8) throw new HttpError(502, `The AI could make only ${found.length} good questions. Please try again or ask for fewer.`);
  return { title: title || "My mock test", questions: found };
}

export async function makeInterview(details: string, pdf?: Uint8Array): Promise<{ title: string; plan: PlannedQuestion[] }> {
  return askJson(
    {
      system: `You plan mock interviews for candidates in India.
Return only JSON: {"title": "short interview name, at most 6 words", "questions": [{"question": "...", "points": "what a good answer covers, in a few words"}]}
Write exactly ${INTERVIEW_LENGTH} questions, from an easy introduction to harder ones, that fit the candidate's details, resume or PDF. Each question must be one or two spoken sentences. Never ask about religion, caste, marriage or party politics. Use plain text.
${DATA_RULE}`,
      pdf,
      messages: [{ role: "user", text: `Candidate's details:\n${details || "Use the PDF."}` }],
    },
    (data) => {
      const plan = list(obj(data).questions)
        .map((r) => ({ q: str(obj(r).question, 600), points: str(obj(r).points, 400) }))
        .filter((p) => p.q)
        .slice(0, INTERVIEW_LENGTH);
      if (plan.length < INTERVIEW_LENGTH) throw new Error("too few interview questions");
      return { title: str(obj(data).title, 70) || "My interview", plan };
    },
  );
}
