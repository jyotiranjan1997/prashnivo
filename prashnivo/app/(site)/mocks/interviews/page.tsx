import type { Metadata } from "next";
import Link from "next/link";
import { InterviewList } from "@/components/catalogue-list";
import { StartMock } from "@/components/start";
import { aiReady } from "@/lib/ai";
import { pageUser } from "@/lib/auth";
import { usage } from "@/lib/limits";

export const metadata: Metadata = { title: "AI interviews" };

export default async function MockInterviews() {
  const u = await usage(await pageUser("/mocks/interviews"));
  const left = u.unlimited ? null : Math.max(0, u.mockLimit - u.mocksUsed);
  return (
    <main className="wrap page">
      <h1>AI interviews</h1>
      <p className="soft" style={{ marginTop: 10 }}>{left === null ? "You are the admin, so there is no limit." : `You have ${left} of ${u.mockLimit} free mocks left.`} Speak or type your answers. <Link href="/how-it-works#interview">Read the steps first</Link></p>
      {!aiReady() && <p className="note" style={{ marginTop: 14 }}>AI interviews are off until the admin adds a free Gemini key.</p>}
      <InterviewList action={(type, slug, title) => <StartMock type={type} slug={slug} title={title} left={left} />} />
      <section className="stack">
        <h2>Another job?</h2>
        <p>Add the job notice or your resume, and the AI plays that panel.</p>
        <Link className="btn fill" href="/create?type=interview">Make my interview</Link>
      </section>
    </main>
  );
}
