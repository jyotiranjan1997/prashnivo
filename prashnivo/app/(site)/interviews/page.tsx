import type { Metadata } from "next";
import Link from "next/link";
import { InterviewList } from "@/components/catalogue-list";
import { HelpBand, PageHead } from "@/components/sections";

export const metadata: Metadata = { title: "Mock interviews", description: "HR, government IT, bank IT, officer and software developer mock interviews with marks and better answers." };

export default function Interviews() {
  return (
    <main>
      <PageHead title="Mock interviews">
        <p>Eight questions, one at a time. Speak or type. The interviewer can ask a follow-up, and you get marks for every answer.</p>
        <Link className="btn gold" href="/mocks/interviews">Start an interview</Link>
      </PageHead>
      <section className="wrap part">
        <h2>Choose your panel</h2>
        <InterviewList action={(_t, slug, title) => <Link className="btn" href={`/interviews/${slug}`}>See guide<span className="sr"> for {title}</span></Link>} />
      </section>
      <section className="wrap part stack">
        <h2>First interview of your life?</h2>
        <p>Read the eight steps, from choosing the interview to repeating your weak answers.</p>
        <Link className="btn" href="/how-it-works#interview">Read the steps</Link>
      </section>
      <HelpBand />
    </main>
  );
}
