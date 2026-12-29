import { aiReady } from "@/lib/ai";
import { needUser } from "@/lib/auth";
import { INTERVIEWS, PAPERS, type InterviewType } from "@/lib/catalogue";
import { attempts } from "@/lib/db";
import { drawPaper, newExam, paperFields } from "@/lib/exam";
import { api, body, HttpError } from "@/lib/http";
import { newInterview } from "@/lib/interview";
import { returnMock, takeMock } from "@/lib/limits";

/** Starts a ready-made exam or interview. This uses one mock. */
export const POST = api(async (req: Request) => {
  const user = await needUser();
  const { type, slug } = await body(req);
  const paper = type === "exam" && PAPERS.find((p) => p.slug === slug);
  const interview = type === "interview" && INTERVIEWS.find((p) => p.slug === slug);
  if (!paper && !interview) throw new HttpError(404, "This mock was not found.");
  if (interview && !aiReady()) throw new HttpError(503, "AI interviews are not set up yet. The admin needs to add a free Gemini key.");

  const a = paper
    ? newExam({ ...paperFields(paper), kind: "exam", questions: drawPaper(paper) }, { userId: user._id }, true)
    : newInterview(user, interview as InterviewType);
  await takeMock(user);
  try {
    await (await attempts()).insertOne(a);
  } catch (e) {
    await returnMock(user);
    throw e;
  }
  return { id: a._id.toHexString() };
});
