import type { Metadata } from "next";
import Link from "next/link";
import { CallButton, WhatsAppButton } from "@/components/contact-links";
import { List, PageHead } from "@/components/sections";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About us" };

export default function About() {
  return (
    <main>
      <PageHead title="About Prashnivo"><p>Prashnivo comes from prashna, the word for question in Odia, Hindi and Sanskrit. We believe a student who has met the questions before is calm on the real day.</p></PageHead>
      <section className="wrap part duo" style={{ alignItems: "start" }}>
        <div className="stack">
          <h2>Why it exists</h2>
          <p>Good mock tests often cost money, and a real mock interview is hard to find outside big cities. Prashnivo gives both in one place, on any phone.</p>
          <p>You sit a paper with the real clock and negative marking, or face an interviewer that asks the next question. Then you see what went wrong and how to put it right.</p>
          <Link className="btn fill" href="/how-it-works">See how it works</Link>
        </div>
        <List title="What we promise" items={["Every question comes with an explanation.", "Questions are practice questions. We never claim to have a leaked paper.", "AI-written questions and marks are labelled as AI, because AI can be wrong.", "You can delete your account and all your records yourself."]} />
      </section>
      <section className="band tint">
        <div className="wrap duo">
          <div className="stack">
            <h2>Built and developed by {SITE.developer}</h2>
            <p>For ideas, corrections, school or coaching use, or work together, write or call directly.</p>
          </div>
          <div className="row"><WhatsAppButton text="Hello, I saw Prashnivo and want to talk." /><CallButton /><a className="btn" href={`mailto:${SITE.email}`}>Email</a></div>
        </div>
      </section>
    </main>
  );
}
