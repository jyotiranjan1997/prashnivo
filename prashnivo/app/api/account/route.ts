import bcrypt from "bcryptjs";
import { needUser, signIn, signOut } from "@/lib/auth";
import { attempts, chats, users } from "@/lib/db";
import { api, body, HttpError, text, throttle } from "@/lib/http";
import type { User } from "@/lib/types";

async function checkPassword(user: User, password: unknown) {
  await throttle(`password:${user._id}`, 10, 900);
  if (typeof password !== "string" || !(await bcrypt.compare(password, user.hash))) {
    throw new HttpError(403, "The current password is not correct.");
  }
}

export const PATCH = api(async (req: Request) => {
  const user = await needUser();
  const b = await body(req);
  if ("name" in b) {
    const name = text(b.name, 60);
    if (!name) throw new HttpError(400, "Please enter your name.");
    await (await users()).updateOne({ _id: user._id }, { $set: { name } });
    return;
  }
  if (user.role === "admin") throw new HttpError(400, "The admin password is set in the server settings.");
  await checkPassword(user, b.current);
  const next = typeof b.password === "string" ? b.password : "";
  if (next.length < 8 || Buffer.byteLength(next) > 72) throw new HttpError(400, "The new password needs 8 to 72 characters.");
  const session = user.session + 1;
  await (await users()).updateOne({ _id: user._id }, { $set: { hash: await bcrypt.hash(next, 11), session } });
  await signIn({ _id: user._id, session });
});

/** Deletes the account and everything stored for it. */
export const DELETE = api(async (req: Request) => {
  const user = await needUser();
  if (user.role === "admin") throw new HttpError(400, "The admin account cannot be deleted here.");
  await checkPassword(user, (await body(req)).current);
  await Promise.all([(await attempts()).deleteMany({ userId: user._id }), (await chats()).deleteMany({ userId: user._id })]);
  await (await users()).deleteOne({ _id: user._id });
  await signOut();
});
