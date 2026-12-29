import { needUser } from "@/lib/auth";
import { makeInterview, makeQuestions } from "@/lib/custom";
import { attempts } from "@/lib/db";
import { newExam } from "@/lib/exam";
import { api, HttpError, text, throttle } from "@/lib/http";
import { newInterview } from "@/lib/interview";
import { returnMock, takeMock } from "@/lib/limits";

export const maxDuration = 240;
const MAX_PDF = 4 * 1024 * 1024;

/** Makes a mock from the student's details, a PDF, or both. This uses one mock. */
export const POST = api(async (req: Request) => {
  const user = await needUser();
  const form = await req.formData().catch(() => null);
  if (!form) throw new HttpError(400, "The request was not valid.");
  const type = form.get("type");
  const details = text(form.get("details"), 6000);
  const file = form.get("file");
  let pdf: Uint8Array | undefined;
  if (file instanceof File && file.size) {
    if (file.size > MAX_PDF) throw new HttpError(413, "The PDF is larger than 4 MB. Please send a smaller one.");
    pdf = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder("latin1").decode(pdf.subarray(0, 1024)).indexOf("%PDF-") < 0) throw new HttpError(415, "This file is not a PDF.");
  }
  if (!pdf && details.length < 10) throw new HttpError(400, "Tell the AI about your exam or job, or add a PDF.");
  await throttle(`custom:${user._id}`, 12, 3600);

  await takeMock(user);
  try {
    let a;
    if (type === "interview") {
      const made = await makeInterview(details, pdf);
      const brief = `A mock interview made for this candidate: "${made.title}". The candidate wrote: ${details.slice(0, 800) || "(only a PDF was given)"}`;
      a = newInterview(user, { slug: "custom", title: made.title, brief, plan: made.plan });
    } else {
      const count = Number(form.get("count"));
      if (![10, 20, 30, 50].includes(count)) throw new HttpError(400, "Please choose 10, 20, 30 or 50 questions.");
      const minutes = Math.min(180, Math.max(5, Math.round(Number(form.get("minutes")) || count)));
      const negative = [0, 0.25, 0.33, 0.5].includes(Number(form.get("negative"))) ? Number(form.get("negative")) : 0.25;
      const made = await makeQuestions(details, count, pdf);
      a = newExam(
        { kind: "custom", slug: "custom", title: made.title, minutes, mark: 1, negative, sections: [{ name: "All questions", count: made.questions.length }], questions: made.questions },
        { userId: user._id },
        false,
      );
    }
    await (await attempts()).insertOne(a);
    return { id: a._id.toHexString(), type: a.kind === "interview" ? "interview" : "exam" };
  } catch (e) {
    await returnMock(user);
    throw e;
  }
});
