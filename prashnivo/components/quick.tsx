"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, message } from "./client";

const CHOICES = [
  { slug: "quick-it", title: "Government IT Developer", about: "Programming, databases, networks, security" },
  { slug: "quick-general", title: "General exam mix", about: "Awareness, reasoning and maths" },
];

export function QuickStart() {
  const router = useRouter();
  const [slug, setSlug] = useState(CHOICES[0].slug);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start() {
    setBusy(true);
    setError("");
    try {
      const { id } = await call<{ id: string }>("/api/quick", "POST", { slug });
      router.push(`/exam/${id}`);
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <div className="sheet stack" id="quick">
      <h2>Try 15 questions now</h2>
      <p className="soft">12 minutes, no login. Pick a paper and start.</p>
      <div className="opts" role="radiogroup" aria-label="Quick test paper">
        {CHOICES.map((c, i) => (
          <button key={c.slug} type="button" role="radio" aria-checked={slug === c.slug} className="pick" onClick={() => setSlug(c.slug)}>
            <span className="bub" aria-hidden="true">{"AB"[i]}</span>
            <span><b>{c.title}</b><br /><span className="soft small">{c.about}</span></span>
          </button>
        ))}
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      <button className="btn fill" onClick={start} disabled={busy}>{busy ? "Opening the paper" : "Start the 15-question test"}</button>
    </div>
  );
}
