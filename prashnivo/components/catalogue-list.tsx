import { INTERVIEW_LENGTH, INTERVIEWS, PAPERS } from "@/lib/catalogue";

type Action = (type: "exam" | "interview", slug: string, title: string) => React.ReactNode;

export function PaperList({ action, notes }: { action: Action; notes?: boolean }) {
  return (
    <div className="papers">
      {PAPERS.map((p) => (
        <article key={p.slug} className="paper">
          <div>
            <h3>{p.title}</h3>
            <p className="soft">{p.exam}</p>
            <p className="small" style={{ marginTop: 6, maxWidth: "58ch" }}>{p.about}{notes && ` ${p.note}`}</p>
          </div>
          <dl className="facts num">
            <div><dt>Questions</dt><dd>{p.sections.reduce((n, s) => n + s.count, 0)}</dd></div>
            <div><dt>Minutes</dt><dd>{p.minutes}</dd></div>
            <div><dt>Wrong</dt><dd>-{p.negative}</dd></div>
          </dl>
          {action("exam", p.slug, p.title)}
        </article>
      ))}
    </div>
  );
}

export function InterviewList({ action }: { action: Action }) {
  return (
    <div className="papers">
      {INTERVIEWS.map((p) => (
        <article key={p.slug} className="paper">
          <div>
            <h3>{p.title}</h3>
            <p className="small" style={{ marginTop: 4, maxWidth: "58ch" }}>{p.about}</p>
          </div>
          <dl className="facts num"><div><dt>Questions</dt><dd>{INTERVIEW_LENGTH}</dd></div></dl>
          {action("interview", p.slug, p.title)}
        </article>
      ))}
    </div>
  );
}
