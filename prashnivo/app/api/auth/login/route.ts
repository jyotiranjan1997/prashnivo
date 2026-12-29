import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { adminEmail, isAdminPassword, signIn } from "@/lib/auth";
import { users } from "@/lib/db";
import { api, body, clientIp, HttpError, text, throttle } from "@/lib/http";
import type { User } from "@/lib/types";

const WRONG = "The email or password is not correct.";
// Compared when no account exists, so the reply takes the same time in both cases.
const NO_USER = bcrypt.hashSync("no such user", 11);

async function admin(email: string): Promise<User> {
  const c = await users();
  const fresh: Omit<User, "_id" | "role"> = {
    name: "Admin", email, hash: "", session: 1, createdAt: new Date(),
    mocksUsed: 0, mockLimit: null, chatLimit: null, chatDay: "", chatUsed: 0, blocked: false,
  };
  await c.updateOne({ email }, { $setOnInsert: { _id: new ObjectId(), ...fresh }, $set: { role: "admin" } }, { upsert: true });
  return (await c.findOne({ email }))!;
}

export const POST = api(async (req: Request) => {
  const b = await body(req);
  const email = text(b.email, 200).toLowerCase();
  const password = typeof b.password === "string" ? b.password.slice(0, 200) : "";
  const ip = await clientIp();
  await throttle(`login:${ip}:${email}`, 10, 900);
  await throttle(`login:${ip}`, 100, 900);

  if (email && email === adminEmail()) {
    if (!isAdminPassword(password)) throw new HttpError(401, WRONG);
    return signIn(await admin(email));
  }
  const user = await (await users()).findOne({ email });
  const good = await bcrypt.compare(password, user?.hash || NO_USER);
  if (!user || !good) throw new HttpError(401, WRONG);
  if (user.blocked) throw new HttpError(403, "This account is blocked. Please contact the admin.");
  await signIn(user);
});
