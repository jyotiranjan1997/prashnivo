"use client";

/** Calls our API and throws an Error with a message that can be shown. */
export async function call<T = Record<string, unknown>>(url: string, method = "POST", data?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      ...(data instanceof FormData ? { body: data } : data !== undefined ? { body: JSON.stringify(data), headers: { "Content-Type": "application/json" } } : {}),
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || "Something went wrong. Please try again.");
  return out as T;
}

export const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Please try again.");
