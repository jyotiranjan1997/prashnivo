import bcrypt from "bcryptjs";
import { MongoServerError, ObjectId } from "mongodb";
import { adminEmail, signIn } from "@/lib/auth";
import { users } from "@/lib/db";
import { api, body, clientIp, HttpError, text, throttle } from "@/lib/http";
import type { User } from "@/lib/types";

export const POST = api(async (req: Request) => {
  await throttle(`signup:${await clientIp()}`, 30, 3600);
  const b = await body(req);
  const name = text(b.name, 60);
  const email = text(b.email, 200).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (!name) throw new HttpError(400, "Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Please enter a valid email address.");
  if (password.length < 8) throw new HttpError(400, "The password needs 8 or more characters.");
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, "The password is too long. Please use up to 72 characters.");
  // The admin account is set in the server settings and can never be taken by signing up.
  if (email === adminEmail()) throw new HttpError(409, "An account with this email already exists. Please log in.");
  const user: User = {
    _id: new ObjectId(),
    name,
    email,
    hash: await bcrypt.hash(password, 11),
    role: "student",
    session: 1,
    createdAt: new Date(),
    mocksUsed: 0,
    mockLimit: null,
    chatLimit: null,
    chatDay: "",
    chatUsed: 0,
    blocked: false,
  };
  try {
    await (await users()).insertOne(user);
  } catch (e) {
    if (e instanceof MongoServerError && e.code === 11000) throw new HttpError(409, "An account with this email already exists. Please log in.");
    throw e;
  }
  await signIn(user);
});
