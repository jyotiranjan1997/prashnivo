import "server-only";
import type { User } from "./types";
import { attempts } from "./db";
import { settleAll } from "./exam";

export const KIND = { quick: "Quick test", exam: "Exam", custom: "My own mock", interview: "Interview" } as const;

/** The student's records, newest first, without the questions. */
export async function records(user: User) {
  await settleAll(user._id);
  const rows = await (await attempts())
    .find({ userId: user._id })
    .project<{ _id: unknown; kind: keyof typeof KIND; title: string; status: string; percent?: number; createdAt: Date; submittedAt?: Date; result?: { score: number; max: number; topics: { topic: string; correct: number; total: number }[] } }>(
      { kind: 1, title: 1, status: 1, percent: 1, createdAt: 1, submittedAt: 1, "result.score": 1, "result.max": 1, "result.topics": 1 },
    )
    .sort({ createdAt: -1 })
    .limit(300)
    .toArray();
  return rows.map((r) => ({
    id: String(r._id),
    kind: r.kind,
    title: r.title,
    status: r.status,
    percent: r.percent,
    score: r.kind === "interview" ? (r.percent === undefined ? "" : `${r.percent} / 100`) : r.result ? `${r.result.score} / ${r.result.max}` : "",
    date: (r.submittedAt ?? r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }),
    topics: r.result?.topics ?? [],
    href: r.status === "submitted" ? `/result/${r._id}` : `/${r.kind === "interview" ? "interview" : "exam"}/${r._id}`,
  }));
}
export type Row = Awaited<ReturnType<typeof records>>[number];
