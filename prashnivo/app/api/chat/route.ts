import { ObjectId } from "mongodb";
import { ask, list, obj, str } from "@/lib/ai";
import { currentUser, needUser } from "@/lib/auth";
import { chats } from "@/lib/db";
import { api, body, clientIp, HttpError, text, throttle } from "@/lib/http";
import { defaultLimits, returnChat, takeChat, today, usage } from "@/lib/limits";
import { helperFacts } from "@/lib/site";

export const maxDuration = 120;

const GUEST_DAILY = 5;
/** Keeps visitors from using up the free AI quota of the students. */
const ALL_GUESTS_DAILY = 100;

const system = (facts: string, guest: boolean) => `You are the helper and study tutor in Prashnivo, a website for students in India who prepare for government exams, IT jobs and interviews. Today is ${today()}.
Answer in the language the student uses, in simple words. Give the answer first, then a short explanation. For maths and code, show the steps.
Use only simple Markdown: short paragraphs, "- " lists, **bold** and code blocks. Do not use tables, headings or LaTeX.
If you are not sure, or the fact may have changed (exam dates, office holders, prices, current affairs), say so and tell the student to check the official website. Never invent a source or claim to have a leaked paper.
${guest ? "This visitor has no account yet. Keep the answer under 120 words.\n" : ""}
${facts}`;

export const POST = api(async (req: Request) => {
  const user = await currentUser();
  const b = await body(req);
  const message = text(b.message, user ? 3000 : 600);
  if (!message) throw new HttpError(400, "Please type a question.");
  const d = await defaultLimits();
  const facts = helperFacts(d.mocks, d.chat);

  if (!user) {
    const full = `You have used your ${GUEST_DAILY} free questions for today. Create a free account to ask ${d.chat} questions a day.`;
    await throttle(`guest-chat:${await clientIp()}`, GUEST_DAILY, 86400, full);
    await throttle("guest-chat:all", ALL_GUESTS_DAILY, 86400, "The free visitor questions are used up for today. Create a free account to keep asking.");
    // A visitor's chat is not stored, so the browser sends the last few messages along.
    const past = list(b.history).slice(-4).flatMap((m) => {
      const t = str(obj(m).text, 1200);
      return t ? [{ role: obj(m).role === "assistant" ? ("assistant" as const) : ("user" as const), text: t }] : [];
    });
    while (past[0]?.role === "assistant") past.shift();
    return { reply: await ask({ system: system(facts, true), messages: [...past, { role: "user", text: message }] }), left: null };
  }

  await takeChat(user);
  const c = await chats();
  try {
    const history = (await c.find({ userId: user._id }).sort({ at: -1 }).limit(12).toArray()).reverse();
    // The conversation sent to the AI must start with the student.
    while (history[0]?.role === "assistant") history.shift();
    const reply = await ask({
      system: system(facts, false),
      messages: [...history.map((m) => ({ role: m.role, text: m.text })), { role: "user", text: message }],
    });
    const at = Date.now();
    await c.insertMany([
      { _id: new ObjectId(), userId: user._id, role: "user", text: message, at: new Date(at) },
      { _id: new ObjectId(), userId: user._id, role: "assistant", text: reply, at: new Date(at + 1) },
    ]);
    const u = await usage(user);
    return { reply, left: u.unlimited ? null : Math.max(0, u.chatLimit - u.chatUsed - 1) };
  } catch (e) {
    await returnChat(user);
    throw e;
  }
});

/** The last messages, for the chat window that opens on every page. */
export const GET = api(async () => {
  const user = await needUser();
  const [u, rows] = await Promise.all([usage(user), (await chats()).find({ userId: user._id }).sort({ at: -1 }).limit(20).toArray()]);
  return { messages: rows.reverse().map((m) => ({ role: m.role, text: m.text })), left: u.unlimited ? null : Math.max(0, u.chatLimit - u.chatUsed) };
});

export const DELETE = api(async () => {
  const user = await needUser();
  await (await chats()).deleteMany({ userId: user._id });
});
