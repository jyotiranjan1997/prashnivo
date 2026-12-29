import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Logo } from "@/components/art";
import { ExamRunner } from "@/components/exam-runner";
import { BeginButton } from "@/components/start";
import { ownAttempt, sectionWindows, settle } from "@/lib/exam";

export const metadata: Metadata = { title: "Test" };

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = await ownAttempt(id);
  if (!found || found.kind === "interview") notFound();
  const a = await settle(found);
  if (a.status === "submitted") redirect(`/result/${id}`);
  if (a.status === "ready") {
    return (
      <main className="narrow page stack">
        <Logo href="/dashboard" />
        <h1 style={{ marginTop: 36 }}>{a.title}</h1>
        <p className="soft">Your mock is ready. It stays in your records, so you can also start it later.</p>
        <dl className="facts num" style={{ margin: "24px 0" }}>
          <div><dt>Questions</dt><dd>{a.questions.length}</dd></div>
          <div><dt>Minutes</dt><dd>{a.minutes}</dd></div>
          <div><dt>Correct</dt><dd>+{a.mark}</dd></div>
          <div><dt>Wrong</dt><dd>{a.negative ? `-${a.negative}` : "0"}</dd></div>
        </dl>
        <p className="note">The AI wrote these questions, so a few answers may be wrong. If one looks wrong, check it with a book or the tutor.</p>
        <p>The clock keeps running if you close the page.</p>
        <BeginButton id={id} />
        <p><Link href="/dashboard">Back to my dashboard</Link></p>
      </main>
    );
  }
  return (
    <ExamRunner
      id={id}
      title={a.title}
      sections={a.sections.map((s) => s.name)}
      windows={a.sectional ? sectionWindows(a) : null}
      // The correct answers and explanations stay on the server until the test is submitted.
      questions={a.questions.map(({ q, o, s }) => ({ q, o, s }))}
      saved={a.answers}
      endsAt={a.endsAt!.getTime()}
      serverNow={new Date().getTime()}
    />
  );
}
