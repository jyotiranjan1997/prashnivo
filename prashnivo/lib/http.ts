import "server-only";
import { headers } from "next/headers";
import { throttles } from "./db";

/** An error whose message is safe to show to the person. */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Wraps a route handler so that every failure becomes a JSON error. */
export function api<A extends unknown[]>(fn: (...args: A) => Promise<unknown>) {
  return async (...args: A): Promise<Response> => {
    try {
      const out = await fn(...args);
      return out instanceof Response ? out : Response.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      console.error(e);
      return Response.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}

export async function body(req: Request): Promise<Record<string, unknown>> {
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "The request was not valid.");
  return data as Record<string, unknown>;
}

export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** Allows `max` calls for each key in a time window. */
export async function throttle(key: string, max: number, seconds: number, message = "Too many tries. Please wait a few minutes and try again.") {
  const slot = Math.floor(Date.now() / (seconds * 1000));
  const row = await (await throttles()).findOneAndUpdate(
    { _id: `${key}:${slot}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((slot + 1) * seconds * 1000) } },
    { upsert: true, returnDocument: "after" },
  );
  if (row && row.count > max) throw new HttpError(429, message);
}
