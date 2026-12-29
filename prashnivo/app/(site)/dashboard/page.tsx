import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { RecordTable } from "@/components/record-table";
import { Trend } from "@/components/trend";
import { pageUser } from "@/lib/auth";
import { upcoming } from "@/lib/catalogue";
import { today, usage } from "@/lib/limits";
import { records } from "@/lib/records";

export const metadata: Metadata = { title: "Dashboard" };

const START: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/mocks", icon: "exam", title: "Mock exam", text: "Full paper with a clock" },
  { href: "/mocks/interviews", icon: "mic", title: "AI interview", text: "HR, IT, bank, officer" },
  { href: "/create", icon: "create", title: "Make my own", text: "From details or a PDF" },
  { href: "/chat", icon: "chat", title: "AI tutor", text: "Ask any doubt" },
];

const topicMock = (topic: string) => `/create?details=${encodeURIComponent(`Topic practice: ${topic}. Government exam level, from easy to hard, with clear explanations.`)}`;

export default async function Dashboard() {
  const user = await pageUser("/dashboard");
  const [u, rows] = await Promise.all([usage(user), records(user)]);
  const scored = rows.filter((r) => r.status === "submitted" && r.percent !== undefined);
  const open = rows.filter((r) => r.status !== "submitted");
  const average = scored.length ? Math.round(scored.reduce((n, r) => n + r.percent!, 0) / scored.length) : null;
  const best = scored.length ? Math.max(...scored.map((r) => r.percent!)) : null;
  const left = Math.max(0, u.mockLimit - u.mocksUsed);
  const canMock = u.unlimited || left > 0;

  const topics = new Map<string, { correct: number; total: number }>();
  for (const t of rows.flatMap((r) => r.topics)) {
    const x = topics.get(t.topic) ?? { correct: 0, total: 0 };
    topics.set(t.topic, { correct: x.correct + t.correct, total: x.total + t.total });
  }
  const weak = [...topics].filter(([, t]) => t.total >= 3 && t.correct < t.total).sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total).slice(0, 5);
  const day = today();
  const exams = upcoming(day).slice(0, 5);

  // One clear next step, from the most urgent to the most general.
  const next = open[0]
    ? {
        title: open[0].title,
        text: open[0].status === "ready" ? "Your mock is ready. Start it when you have time to finish it." : open[0].status === "scoring" ? "Your answers are saved. Get your marks now." : "You left this open. Go back and finish it.",
        href: open[0].href,
        go: open[0].status === "ready" ? "Open my mock" : "Continue",
      }
    : !scored.length
      ? { title: "Take the 15-question test", text: "It takes 12 minutes, does not use a free mock, and shows where you stand.", href: "/#quick", go: "Start the quick test" }
      : weak[0] && canMock
        ? { title: `Practise ${weak[0][0].toLowerCase()}`, text: `You got ${weak[0][1].correct} of ${weak[0][1].total} right so far. A short mock on this topic will help the most.`, href: topicMock(weak[0][0]), go: "Make a topic mock" }
        : weak[0]
          ? { title: `Ask about ${weak[0][0].toLowerCase()}`, text: `You got ${weak[0][1].correct} of ${weak[0][1].total} right so far. The AI tutor can explain the basics.`, href: `/chat?ask=${encodeURIComponent(`Teach me the basics of ${weak[0][0]} for government exams, with 3 examples.`)}`, go: "Ask the tutor" }
          : { title: "Try an interview next", text: "Your exam scores look good. Practise speaking your answers.", href: "/mocks/interviews", go: "Choose an interview" };

  return (
    <main className="wrap page dash">
      <h1>Hello, {user.name.split(" ")[0]}</h1>

      <section className="next">
        <div><p>Your next step</p><h2>{next.title}</h2><p>{next.text}</p></div>
        <Link className="btn gold" href={next.href}>{next.go}</Link>
      </section>

      <nav className="starts" aria-label="Start">
        {START.map((s) => <Link key={s.href} href={s.href}><Icon name={s.icon} size={26} /><b>{s.title}</b><span>{s.text}</span></Link>)}
      </nav>

      <div className="top num">
        <div>
          <p className="soft">Free mocks left</p>
          <p className="big">{u.unlimited ? "Unlimited" : `${left} of ${u.mockLimit}`}</p>
          {!u.unlimited && u.mockLimit > 0 && u.mockLimit <= 12 && (
            <div className="pips" aria-hidden="true">{Array.from({ length: u.mockLimit }, (_, i) => <i key={i} className={i < left ? "left" : ""} />)}</div>
          )}
        </div>
        <div>
          <p className="soft">Average score</p>
          <p className="big">{average === null ? "None" : `${average}%`}</p>
          <p className="small soft">{best === null ? "No scored mock yet" : `Best ${best}% in ${scored.length} ${scored.length === 1 ? "mock" : "mocks"}`}</p>
        </div>
        <div>
          <p className="soft">AI questions left today</p>
          <p className="big">{u.unlimited ? "No limit" : Math.max(0, u.chatLimit - u.chatUsed)}</p>
          <Link className="small" href="/chat">Ask the tutor</Link>
        </div>
      </div>

      <div className="cols">
        <section className="panel">
          <h2>Your progress</h2>
          {scored.length ? (
            <Trend points={scored.slice(0, 12).reverse().map((r) => ({ title: r.title, date: r.date, percent: r.percent! }))} />
          ) : (
            <p style={{ marginTop: 10 }}>Your scores appear here after your first mock.</p>
          )}
        </section>
        <section className="panel">
          <h2>Weak topics</h2>
          {weak.length ? (
            <div className="bars">
              {weak.map(([name, t]) => (
                <Link key={name} className="bar" href={`/chat?ask=${encodeURIComponent(`Teach me the basics of ${name} for government exams, with 3 examples.`)}`} title={`Ask the tutor about ${name}`}>
                  <div><span>{name}</span><span className="num">{t.correct} of {t.total}</span></div>
                  <div className="track"><i style={{ width: `${(t.correct / t.total) * 100}%` }} /></div>
                </Link>
              ))}
            </div>
          ) : <p style={{ marginTop: 10 }}>Take an exam mock to find the topics that need work.</p>}
        </section>
        <section className="panel">
          <div className="row between"><h2>Recent mocks</h2>{rows.length > 0 && <Link href="/records">All records</Link>}</div>
          {rows.length ? <RecordTable rows={rows.slice(0, 5)} /> : <p style={{ marginTop: 10 }}>No mocks yet.</p>}
        </section>
        <section className="panel">
          <div className="row between"><h2>Upcoming exams</h2><Link href="/exams">Patterns</Link></div>
          <table className="table">
            <thead><tr><th>Exam</th><th>Date</th></tr></thead>
            <tbody>
              {exams.map((e) => <tr key={e.name}><td>{e.name}</td><td>{e.when}{!e.firm && <><br /><span className="small soft">not final</span></>}</td></tr>)}
            </tbody>
          </table>
          <p className="small soft" style={{ marginTop: 10 }}>Confirm every date on the official site.</p>
        </section>
      </div>
    </main>
  );
}
