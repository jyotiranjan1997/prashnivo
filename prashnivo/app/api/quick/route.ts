import { currentUser, guestId } from "@/lib/auth";
import { QUICK } from "@/lib/catalogue";
import { attempts } from "@/lib/db";
import { drawPaper, newExam, paperFields } from "@/lib/exam";
import { api, body, clientIp, HttpError, throttle } from "@/lib/http";

/** The free 15-question test. It needs no account and does not use a mock. */
export const POST = api(async (req: Request) => {
  await throttle(`quick:${await clientIp()}`, 40, 3600);
  const { slug } = await body(req);
  const paper = QUICK.find((p) => p.slug === slug);
  if (!paper) throw new HttpError(404, "This test was not found.");
  const user = await currentUser();
  const a = newExam(
    { ...paperFields(paper), kind: "quick", title: `Quick test: ${paper.title}`, questions: drawPaper(paper) },
    user ? { userId: user._id } : { guest: (await guestId(true))! },
    true,
  );
  await (await attempts()).insertOne(a);
  return { id: a._id.toHexString() };
});
