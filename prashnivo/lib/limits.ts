import "server-only";
import { settings, users } from "./db";
import { HttpError } from "./http";
import type { User } from "./types";

export const DEFAULT_LIMITS = { mocks: 4, chat: 20 };

export async function defaultLimits() {
  const s = await (await settings()).findOne({ _id: "limits" });
  return { mocks: s?.mocks ?? DEFAULT_LIMITS.mocks, chat: s?.chat ?? DEFAULT_LIMITS.chat };
}

/** The date in India, because the daily chat limit resets at midnight there. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export type Usage = { unlimited: boolean; mocksUsed: number; mockLimit: number; chatUsed: number; chatLimit: number };

export async function usage(user: User): Promise<Usage> {
  const d = await defaultLimits();
  return {
    unlimited: user.role === "admin",
    mocksUsed: user.mocksUsed,
    mockLimit: user.mockLimit ?? d.mocks,
    chatUsed: user.chatDay === today() ? user.chatUsed : 0,
    chatLimit: user.chatLimit ?? d.chat,
  };
}

/** Takes one mock from the student's allowance. The check and the count are one atomic step. */
export async function takeMock(user: User) {
  const { mockLimit, unlimited } = await usage(user);
  const done = await (await users()).updateOne(
    unlimited ? { _id: user._id } : { _id: user._id, mocksUsed: { $lt: mockLimit } },
    { $inc: { mocksUsed: 1 } },
  );
  if (!done.matchedCount) {
    throw new HttpError(403, `You have used all ${mockLimit} of your free mocks. Ask the admin if you need more.`);
  }
}

export async function returnMock(user: User) {
  await (await users()).updateOne({ _id: user._id, mocksUsed: { $gt: 0 } }, { $inc: { mocksUsed: -1 } });
}

export async function takeChat(user: User) {
  const { chatLimit, unlimited } = await usage(user);
  const c = await users();
  const day = today();
  await c.updateOne({ _id: user._id, chatDay: { $ne: day } }, { $set: { chatDay: day, chatUsed: 0 } });
  const done = await c.updateOne(
    unlimited ? { _id: user._id } : { _id: user._id, chatUsed: { $lt: chatLimit } },
    { $inc: { chatUsed: 1 } },
  );
  if (!done.matchedCount) {
    throw new HttpError(403, `You have used all ${chatLimit} AI questions for today. They reset at midnight.`);
  }
}

export async function returnChat(user: User) {
  await (await users()).updateOne({ _id: user._id, chatUsed: { $gt: 0 } }, { $inc: { chatUsed: -1 } });
}
