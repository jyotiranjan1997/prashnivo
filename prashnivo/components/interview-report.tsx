import Link from "next/link";
import type { InterviewAttempt } from "@/lib/types";

export function InterviewReport({ a }: { a: InterviewAttempt }) {
  const r = a.report!;
  return (
    <main>
      <section className="result">
        <div className="wrap duo" style={{ alignItems: "start" }}>
          <div>
            <p style={{ fontWeight: 600 }}>{a.title} interview</p>
            <h1 className="score num">{r.score}<small> / 100</small></h1>
            <p style={{ margin: "18px 0 24px", maxWidth: "46ch" }}>{r.summary}</p>
            <div className="row no-print">
              <a className="btn fill" href={`/api/attempts/${a._id}/pdf`} download>Download PDF</a>
              <Link className="btn" href="/mocks/interviews">Take another interview</Link>
            </div>
          </div>
          <div className="stack">
            {r.strengths.length > 0 && <><h2 style={{ fontSize: 24 }}>What went well</h2><ul className="stack" style={{ paddingLeft: 20 }}>{r.strengths.map((s) => <li key={s}>{s}</li>)}</ul></>}
            {r.improve.length > 0 && <><h2 style={{ fontSize: 24, marginTop: 28 }}>What to improve</h2><ul className="stack" style={{ paddingLeft: 20 }}>{r.improve.map((s) => <li key={s}>{s}</li>)}</ul></>}
          </div>
        </div>
      </section>
      <section className="narrow" style={{ padding: "44px 0 80px" }}>
        <h2>Question by question</h2>
        {a.turns.map((t, i) => (
          <article key={i} className="rev stack">
            <p className="row between"><b>Question {i + 1}</b><b className="num" style={{ color: "var(--blue)" }}>{r.items[i].score} / 10</b></p>
            <h3>{t.q}</h3>
            <div><p className="small soft">Your answer</p><p className="pre">{t.a || "No answer"}</p></div>
            <div><p className="small soft">Feedback</p><p className="pre">{r.items[i].feedback}</p></div>
            <div className="ans ok" style={{ display: "block", fontWeight: 400 }}><p className="small">A better answer</p><p className="pre">{r.items[i].better}</p></div>
          </article>
        ))}
      </section>
    </main>
  );
}
