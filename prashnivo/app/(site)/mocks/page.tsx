import type { Metadata } from "next";
import Link from "next/link";
import { PaperList } from "@/components/catalogue-list";
import { StartMock } from "@/components/start";
import { pageUser } from "@/lib/auth";
import { usage } from "@/lib/limits";

export const metadata: Metadata = { title: "Mock exams" };

export default async function Mocks() {
  const u = await usage(await pageUser("/mocks"));
  const left = u.unlimited ? null : Math.max(0, u.mockLimit - u.mocksUsed);
  const action = (type: "exam" | "interview", slug: string, title: string) => <StartMock type={type} slug={slug} title={title} left={left} />;
  return (
    <main className="wrap page">
      <h1>Mock exams</h1>
      <p className="soft" style={{ marginTop: 10 }}>
        {left === null ? "You are the admin, so there is no limit." : `You have ${left} of ${u.mockLimit} free mocks left.`} Every start draws the questions in a new order. <Link href="/exams">See the exam patterns</Link>
      </p>
      <PaperList action={action} notes />
      <section className="stack">
        <h2>Need another exam?</h2>
        <p>Give the details or a PDF, and the AI makes a mock for you.</p>
        <Link className="btn fill" href="/create">Make my own mock</Link>
      </section>
    </main>
  );
}
