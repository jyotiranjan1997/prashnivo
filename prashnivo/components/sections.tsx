import Link from "next/link";
import { whatsapp } from "@/lib/site";
import { CallButton, WhatsAppButton } from "./contact-links";

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section className="page-head">
      <div className="wrap"><h1>{title}</h1>{children && <div className="lead">{children}</div>}</div>
    </section>
  );
}

export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="steps">
      {items.map((s, i) => (
        <li key={s.title}><span className="bub num" aria-hidden="true">{i + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>
      ))}
    </ol>
  );
}

export function List({ title, items }: { title: string; items: string[] }) {
  return <div className="stack"><h2 className="h-small">{title}</h2><ul className="ticks">{items.map((t) => <li key={t}>{t}</li>)}</ul></div>;
}

export function HelpBand() {
  return (
    <section className="band tint help-band">
      <div className="wrap row between">
        <div><h2>Need help from a person?</h2><p>Message or call us about your account, more mocks or a wrong answer.</p></div>
        <div className="row"><WhatsAppButton /><CallButton /></div>
      </div>
    </section>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main>
      <PageHead title={title}><p>Last updated on {updated}</p></PageHead>
      <article className="narrow legal">
        {children}
        <p>Questions about this page? <Link href="/contact">Contact us</Link> or <a href={whatsapp(`Hello, I have a question about the ${title} of Prashnivo.`)}>write on WhatsApp</a>.</p>
      </article>
    </main>
  );
}
