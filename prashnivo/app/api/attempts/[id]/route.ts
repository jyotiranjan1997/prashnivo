import { ObjectId } from "mongodb";
import { needUser } from "@/lib/auth";
import { attempts } from "@/lib/db";
import { mergeAnswers, needExam, submitExam } from "@/lib/exam";
import { api, body, HttpError } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

/** start: begins the clock. save: stores answers during the test. submit: ends the test. */
export const PATCH = api(async (req: Request, { params }: Ctx) => {
  const a = await needExam((await params).id);
  const { action, answers } = await body(req);
  const c = await attempts();
  if (action === "start") {
    const startedAt = new Date();
    const endsAt = new Date(startedAt.getTime() + a.minutes * 60_000);
    await c.updateOne({ _id: a._id, status: "ready" }, { $set: { status: "running", startedAt, endsAt } });
    return;
  }
  if (a.status === "ready") throw new HttpError(409, "This test has not started.");
  if (a.status === "submitted") return { submitted: true };
  const merged = mergeAnswers(a, answers);
  if (action === "submit") {
    await submitExam(a, merged);
    return { submitted: true };
  }
  await c.updateOne({ _id: a._id, status: "running" }, { $set: { answers: merged } });
  return { submitted: false };
});

/** Deletes one record. It does not give the mock back. */
export const DELETE = api(async (_req: Request, { params }: Ctx) => {
  const user = await needUser();
  const { id } = await params;
  const done = ObjectId.isValid(id) && (await (await attempts()).deleteOne({ _id: new ObjectId(id), userId: user._id })).deletedCount;
  if (!done) throw new HttpError(404, "This record was not found.");
});
