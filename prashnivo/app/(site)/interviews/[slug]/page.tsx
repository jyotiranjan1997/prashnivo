import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HelpBand, List, PageHead } from "@/components/sections";
import { INTERVIEWS } from "@/lib/catalogue";
import { INTERVIEW_GUIDES } from "@/lib/guides";

type Props = { params: Promise<{ slug: string }> };
const find = async (p: Props["params"]) => {
  const { slug } = await p;
  return INTERVIEWS.find((x) => x.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? { title: `${p.title} guide`, description: p.about } : {};
}

export default async function InterviewGuidePage({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const g = INTERVIEW_GUIDES[p.slug];
  return (
    <main>
      <PageHead title={p.title}>
        <p>{p.about}</p>
        <Link className="btn gold" href="/mocks/interviews">Take this interview</Link>
      </PageHead>
      <section className="wrap part">
        <h2>Questions to expect</h2>
        <dl className="defs wide">{p.plan.slice(0, 4).map((q) => <div key={q.q}><dt>{q.q}</dt><dd>A good answer covers: {q.points}.</dd></div>)}</dl>
      </section>
      <section className="wrap part duo" style={{ alignItems: "start" }}>
        <List title="How to prepare" items={g.prepare} />
        <div className="stack" style={{ display: "grid", gap: 30 }}>
          <List title="What the panel looks for" items={g.marks} />
          <List title="What to avoid" items={g.avoid} />
        </div>
      </section>
      <HelpBand />
    </main>
  );
}
