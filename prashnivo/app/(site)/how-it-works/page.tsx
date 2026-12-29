import type { Metadata } from "next";
import Link from "next/link";
import { HelpBand, PageHead, Steps } from "@/components/sections";
import { EXAM_STEPS, INTERVIEW_STEPS } from "@/lib/guides";

export const metadata: Metadata = { title: "How it works, step by step", description: "How to give a mock exam and a mock interview, step by step." };

export default function HowItWorks() {
  return (
    <main>
      <PageHead title="How it works, step by step"><p>New here? Follow these steps once. After that you will not need them.</p></PageHead>
      <section className="narrow part" id="exam">
        <h2>How to give a mock exam</h2>
        <Steps items={EXAM_STEPS} />
        <Link className="btn fill" href="/mocks">Choose an exam</Link>
      </section>
      <section className="narrow part" id="interview">
        <h2>How to give a mock interview</h2>
        <Steps items={INTERVIEW_STEPS} />
        <Link className="btn fill" href="/mocks/interviews">Choose an interview</Link>
      </section>
      <section className="narrow part" id="own">
        <h2>How to make your own mock</h2>
        <Steps items={[
          { title: "Open Make my own", text: "Choose a mock exam or a mock interview." },
          { title: "Give the details", text: "Write the exam, subjects and level. Or add a PDF of an old paper, your notes, a job notice or your resume, up to 4 MB." },
          { title: "Set the paper", text: "Choose the number of questions, minutes and the cut for a wrong answer." },
          { title: "Start when you are ready", text: "The AI writes the mock in about a minute. It stays in your records until you start it." },
        ]} />
        <Link className="btn fill" href="/create">Make my own mock</Link>
      </section>
      <HelpBand />
    </main>
  );
}
