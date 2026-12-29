import "server-only";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { attempts, users } from "./db";
import { HttpError } from "./http";
import type { User } from "./types";

const SESSION = "prashnivo_session";
const GUEST = "prashnivo_guest";
const DAY = 86400;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must have 32 or more characters. See README.md, step 3.");
  return new TextEncoder().encode(s);
}

async function cookieOptions(days: number) {
  const https = (await headers()).get("x-forwarded-proto")?.split(",")[0] === "https";
  return { httpOnly: true, sameSite: "lax" as const, secure: https, path: "/", maxAge: days * DAY };
}

export async function signIn(user: Pick<User, "_id" | "session">) {
  const token = await new SignJWT({ v: user.session })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user._id.toHexString())
    .setExpirationTime("14d")
    .sign(secret());
  const jar = await cookies();
  jar.set(SESSION, token, await cookieOptions(14));

  // A quick test taken before login becomes part of the student's records.
  const guest = jar.get(GUEST)?.value;
  if (guest) {
    await (await attempts()).updateMany(
      { guest, userId: null },
      { $set: { userId: user._id }, $unset: { guest: "", expiresAt: "" } },
    );
    jar.delete(GUEST);
  }
}

export async function signOut() {
  (await cookies()).delete(SESSION);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (!payload.sub || !ObjectId.isValid(payload.sub)) return null;
    const user = await (await users()).findOne({ _id: new ObjectId(payload.sub) });
    return user && !user.blocked && user.session === payload.v ? user : null;
  } catch (e) {
    if (e instanceof Error && "code" in e && String(e.code).startsWith("ERR_J")) return null;
    throw e;
  }
});

/** For API routes. */
export async function needUser() {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Please log in first.");
  return user;
}

export async function needAdmin() {
  const user = await needUser();
  if (user.role !== "admin") throw new HttpError(403, "Only the admin can do this.");
  return user;
}

/** For pages: sends visitors to the login page and brings them back after. */
export async function pageUser(path: string) {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  return user;
}

export async function guestId(create = false) {
  const jar = await cookies();
  let id = jar.get(GUEST)?.value;
  if (!id && create) {
    id = randomUUID();
    jar.set(GUEST, id, await cookieOptions(1));
  }
  return id;
}

export const adminEmail = () => (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

export function isAdminPassword(password: string) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (real.length < 8) return false;
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(real), h(password));
}
