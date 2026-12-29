import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HelpBand, List, PageHead } from "@/components/sections";
import { PAPERS } from "@/lib/catalogue";
import { GUIDES } from "@/lib/guides";

type Props = { params: Promise<{ slug: string }> };
const find = async (p: Props["params"]) => {
  const { slug } = await p;
  return PAPERS.find((x) => x.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: `${p.title} pattern and mock`, description: p.about } : {};
}

export default async function ExamGuide({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const g = GUIDES[p.slug];
  const total = p.sections.reduce((n, s) => n + s.count, 0);
  return (
    <main>
      <PageHead title={p.title}>
        <p>{p.exam}. {p.about}</p>
        <dl className="facts num">
          <div><dt>Questions</dt><dd>{total}</dd></div>
          <div><dt>Marks</dt><dd>{total * p.mark}</dd></div>
          <div><dt>Minutes</dt><dd>{p.minutes}</dd></div>
          <div><dt>Wrong answer</dt><dd>-{p.negative}</dd></div>
        </dl>
        <Link className="btn gold" href="/mocks">Take this mock</Link>
      </PageHead>
      <section className="wrap part">
        <h2>Paper pattern</h2>
        <div className="scroll" style={{ marginTop: 14 }}>
          <table className="table num">
            <thead><tr><th>Section</th><th>Questions</th><th>Marks</th><th>Time</th></tr></thead>
            <tbody>{p.sections.map((s) => <tr key={s.name}><td>{s.name}</td><td>{s.count}</td><td>{s.count * p.mark}</td><td>{s.minutes ? `${s.minutes} minutes` : "Shared"}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="small soft" style={{ marginTop: 10 }}>{p.note} Check the official notification before the exam.</p>
      </section>
      <section className="wrap part">
        <h2>What to study</h2>
        <dl className="defs">{g.topics.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.list}</dd></div>)}</dl>
      </section>
      <section className="wrap part duo" style={{ alignItems: "start" }}>
        <List title="How to use your time" items={g.plan} />
        <List title="Selection stages" items={g.stages} />
      </section>
      <HelpBand />
    </main>
  );
}
