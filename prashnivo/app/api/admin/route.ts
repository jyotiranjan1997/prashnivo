import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { needAdmin } from "@/lib/auth";
import { settings, users } from "@/lib/db";
import { api, body, HttpError } from "@/lib/http";

function limit(v: unknown) {
  const n = Number(v);
  if (v === null || v === "" || !Number.isInteger(n) || n < 0 || n > 100_000) throw new HttpError(400, "A limit must be a whole number, 0 or more.");
  return n;
}
const optional = (v: unknown) => (v === null || v === "" ? null : limit(v));

export const PATCH = api(async (req: Request) => {
  await needAdmin();
  const b = await body(req);
  if (b.action === "defaults") {
    await (await settings()).updateOne({ _id: "limits" }, { $set: { mocks: limit(b.mocks), chat: limit(b.chat) } }, { upsert: true });
    return;
  }
  if (typeof b.id !== "string" || !ObjectId.isValid(b.id)) throw new HttpError(404, "This student was not found.");
  const student = { _id: new ObjectId(b.id), role: "student" as const };
  const c = await users();
  let done;
  let password: string | undefined;
  if (b.action === "limits") {
    done = await c.updateOne(student, { $set: { mockLimit: optional(b.mocks), chatLimit: optional(b.chat) } });
  } else if (b.action === "block") {
    done = await c.updateOne(student, { $set: { blocked: b.blocked === true } });
  } else if (b.action === "password") {
    const letters = "abcdefghjkmnpqrstuvwxyz23456789";
    password = Array.from({ length: 12 }, () => letters[randomInt(letters.length)]).join("");
    done = await c.updateOne(student, { $set: { hash: await bcrypt.hash(password, 11) }, $inc: { session: 1 } });
  } else throw new HttpError(400, "The request was not valid.");
  if (!done.matchedCount) throw new HttpError(404, "This student was not found.");
  return { ok: true, password };
});
