import type { Metadata } from "next";
import Link from "next/link";
import { PaperList } from "@/components/catalogue-list";
import { HelpBand, PageHead } from "@/components/sections";
import { EXAMS_CHECKED, PRESETS, upcoming } from "@/lib/catalogue";
import { today } from "@/lib/limits";

export const metadata: Metadata = { title: "Government exam patterns", description: "Questions, marks, minutes and negative marking for government exams, with a full mock for each pattern." };

export default function Exams() {
  return (
    <main>
      <PageHead title="Government exams"><p>See how each paper is set, how to use your time, and then take a full mock with the same pattern.</p></PageHead>
      <section className="wrap part">
        <h2>Papers with a ready mock</h2>
        <PaperList action={(_t, slug, title) => <Link className="btn" href={`/exams/${slug}`}>See pattern<span className="sr"> of {title}</span></Link>} />
      </section>
      <section className="wrap part">
        <h2>Other exams</h2>
        <p style={{ margin: "8px 0 18px" }}>The AI makes a mock for these from the exam pattern. You can change the details before you start.</p>
        <div className="row">
          {PRESETS.filter((p) => p.kind === "exam").map((p) => <Link key={p.label} className="btn" href={`/create?details=${encodeURIComponent(p.details)}`}>{p.label}</Link>)}
          <Link className="btn fill" href="/create">Any other exam</Link>
        </div>
      </section>
      <section className="wrap part">
        <h2>Upcoming exam dates</h2>
        <div className="scroll" style={{ marginTop: 14 }}>
          <table className="table">
            <thead><tr><th>Exam</th><th>Date</th><th>Official site</th></tr></thead>
            <tbody>{upcoming(today()).map((e) => <tr key={e.name}><td>{e.name}</td><td>{e.when}{!e.firm && <span className="soft"> (not final)</span>}</td><td><a href={`https://${e.site}`} target="_blank" rel="noreferrer">{e.site}</a></td></tr>)}</tbody>
          </table>
        </div>
        <p className="small soft" style={{ marginTop: 10 }}>Taken from exam calendar sites on {EXAMS_CHECKED}. Confirm on the official site.</p>
      </section>
      <HelpBand />
    </main>
  );
}
