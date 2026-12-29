import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { InterviewReport } from "@/components/interview-report";
import { currentUser } from "@/lib/auth";
import { ownAttempt, settle } from "@/lib/exam";

export const metadata: Metadata = { title: "Result" };

const askLink = (q: string, o: string[], correct: string) =>
  `/chat?ask=${encodeURIComponent(`Explain this question step by step.\n\n${q}\nOptions: ${o.join("; ")}\nGiven answer: ${correct}`.slice(0, 1500))}`;

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [found, user] = await Promise.all([ownAttempt(id), currentUser()]);
  if (!found) notFound();
  if (found.kind === "interview") {
    if (found.status !== "submitted") redirect(`/interview/${id}`);
    return <InterviewReport a={found} />;
  }
  const a = await settle(found);
  if (a.status !== "submitted") redirect(`/exam/${id}`);
  const r = a.result!;
  const weak = r.topics.filter((t) => t.correct < t.total).slice(0, 4);
  return (
    <main>
      <section className="result">
        <div className="wrap duo">
          <div>
            <p style={{ fontWeight: 600 }}>{a.title}</p>
            <h1 className="score num">{r.score}<small> / {r.max}</small></h1>
            <dl className="facts num" style={{ margin: "18px 0 24px" }}>
              <div><dt>Correct</dt><dd>{r.correct}</dd></div>
              <div><dt>Wrong</dt><dd>{r.wrong}</dd></div>
              <div><dt>Not answered</dt><dd>{r.skipped}</dd></div>
            </dl>
            {user ? (
              <div className="row no-print">
                <a className="btn fill" href={`/api/attempts/${id}/pdf`} download>Download PDF</a>
                <Link className="btn" href="/mocks">Take another mock</Link>
              </div>
            ) : (
              <div className="row">
                <Link className="btn fill" href={`/signup?next=/result/${id}`}>Sign up to see answers and get the PDF</Link>
                <Link href={`/login?next=/result/${id}`}>Log in</Link>
              </div>
            )}
          </div>
          <div>
            <h2 style={{ fontSize: 24 }}>{r.sections.length > 1 ? "Your sections" : "Topics to work on"}</h2>
            <div className="bars">
              {r.sections.length > 1
                ? r.sections.map((s) => <Bar key={s.name} name={s.name} part={s.correct} total={s.total} light />)
                : weak.length ? weak.map((t) => <Bar key={t.topic} name={t.topic} part={t.correct} total={t.total} light />) : <p>Every topic is fully correct.</p>}
            </div>
          </div>
        </div>
      </section>
      <section className="narrow" style={{ padding: "44px 0 80px" }}>
        <h2>Answers and explanations</h2>
        {!user && (
          <p className="note" style={{ marginTop: 16 }}>
            Your score is saved for 24 hours. Create a free account to keep it, read all the explanations and download the PDF.
          </p>
        )}
        {a.questions.map((q, i) => {
          const mine = a.answers[i];
          return (
            <article key={i} className="rev">
              <p className="row">
                <b>Question {i + 1}</b>
                <span className={`tag ${mine === null ? "" : mine === q.a ? "ok" : "no"}`}>{mine === null ? "Not answered" : mine === q.a ? "Correct" : "Wrong"}</span>
                <span className="soft small">{q.t}</span>
              </p>
              <h3 className="q" style={{ letterSpacing: 0 }}>{q.q}</h3>
              {user && (
                <>
                  {q.o.map((o, j) => (
                    <p key={j} className={`ans ${j === q.a ? "ok" : j === mine ? "no" : ""}`}>
                      <span>{"ABCD"[j]}.</span><span>{o}{j === q.a ? " (correct answer)" : j === mine ? " (your answer)" : ""}</span>
                    </p>
                  ))}
                  <p className="pre" style={{ marginTop: 12 }}>{q.x}</p>
                  <Link className="small no-print" href={askLink(q.q, q.o, q.o[q.a])}>Ask the AI tutor about this</Link>
                </>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
}

function Bar({ name, part, total, light }: { name: string; part: number; total: number; light?: boolean }) {
  return (
    <div className="bar">
      <div><span>{name}</span><span className="num">{part} of {total}</span></div>
      <div className="track" style={light ? { background: "#d6ddfb" } : undefined}><i style={{ width: `${(part / total) * 100}%` }} /></div>
    </div>
  );
}
