import type { Metadata } from "next";
import Link from "next/link";
import { HelpBand, List, PageHead } from "@/components/sections";
import { INTERVIEWS, PAPERS } from "@/lib/catalogue";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = { title: "IT developer jobs", description: "Mock exams and interviews for government IT, bank IT and private software developer jobs." };

const papers = ["govt-it-developer", "ibps-so-it-officer"];
const interviews = ["govt-it-developer", "bank-it-officer", "software-developer"];

export default function ItDeveloper() {
  return (
    <main>
      <PageHead title="IT developer jobs">
        <p>One path for NIC and NIELIT posts, bank IT officer posts and private software companies: learn the topics, sit the paper, then face the panel.</p>
        <Link className="btn gold" href="/#quick">Try 15 IT questions</Link>
      </PageHead>
      <section className="wrap part">
        <h2>1. Know the topics</h2>
        <dl className="defs">{GUIDES["govt-it-developer"].topics.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.list}</dd></div>)}</dl>
      </section>
      <section className="wrap part">
        <h2>2. Sit the paper</h2>
        <div className="papers">
          {PAPERS.filter((p) => papers.includes(p.slug)).map((p) => (
            <article key={p.slug} className="paper">
              <div><h3>{p.title}</h3><p className="soft">{p.exam}</p></div>
              <dl className="facts num"><div><dt>Questions</dt><dd>{p.sections.reduce((n, s) => n + s.count, 0)}</dd></div><div><dt>Minutes</dt><dd>{p.minutes}</dd></div></dl>
              <Link className="btn" href={`/exams/${p.slug}`}>See pattern<span className="sr"> of {p.title}</span></Link>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap part">
        <h2>3. Face the panel</h2>
        <div className="papers">
          {INTERVIEWS.filter((p) => interviews.includes(p.slug)).map((p) => (
            <article key={p.slug} className="paper">
              <div><h3>{p.title}</h3><p className="soft">{p.about}</p></div><span />
              <Link className="btn" href={`/interviews/${p.slug}`}>See guide<span className="sr"> for {p.title}</span></Link>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap part duo" style={{ alignItems: "start" }}>
        <List title="A project you can defend" items={["Say what problem it solved and who used it.", "Know why you chose the database and framework.", "Keep one bug story: how you found it and fixed it.", "Know one thing you would build differently now."]} />
        <div className="stack">
          <h2 className="h-small">Have a job notice or resume?</h2>
          <p>Upload it, and the AI writes an interview for that exact post.</p>
          <Link className="btn fill" href="/create?type=interview">Make my interview</Link>
        </div>
      </section>
      <HelpBand />
    </main>
  );
}
