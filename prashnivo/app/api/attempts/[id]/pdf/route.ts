import { needUser } from "@/lib/auth";
import { ownAttempt } from "@/lib/exam";
import { api, HttpError } from "@/lib/http";
import { resultPdf } from "@/lib/pdf";

export const GET = api(async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const user = await needUser();
  const a = await ownAttempt((await params).id);
  if (!a || a.status !== "submitted") throw new HttpError(404, "This result was not found.");
  const pdf = await resultPdf(a, user.name);
  const file = `prashnivo-${a.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "result"}.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${file}"`, "Cache-Control": "private, no-store" },
  });
});
