"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PRESETS } from "@/lib/catalogue";
import { call, message } from "./client";
import { NeedMore } from "./contact-links";

export function CreateForm({ off, noMocks, details: firstDetails, type: firstType }: { off: string; noMocks: boolean; details: string; type: "exam" | "interview" }) {
  const router = useRouter();
  const [type, setType] = useState(firstType);
  const [details, setDetails] = useState(firstDetails);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const count = useRef<HTMLSelectElement>(null);
  const minutes = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("type", type);
    const file = form.get("file");
    if (file instanceof File && file.size > 4 * 1024 * 1024) return setError("The PDF is larger than 4 MB. Please send a smaller one.");
    setBusy(true);
    setError("");
    try {
      const made = await call<{ id: string; type: string }>("/api/custom", "POST", form);
      router.push(`/${made.type}/${made.id}`);
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <div className="opts" role="radiogroup" aria-label="Type of mock" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
        {([["exam", "Mock exam", "Multiple-choice questions with a timer"], ["interview", "Mock interview", "8 spoken-style questions with feedback"]] as const).map(([v, t, about], i) => (
          <button key={v} type="button" role="radio" aria-checked={type === v} className="pick" onClick={() => setType(v)}>
            <span className="bub" aria-hidden="true">{"AB"[i]}</span>
            <span><b>{t}</b><br /><span className="soft small">{about}</span></span>
          </button>
        ))}
      </div>
      <label className="field">{type === "exam" ? "Which exam, subjects and level?" : "Which job or interview? Tell us about yourself too."}
        <textarea className="in" name="details" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={6000}
          placeholder={type === "exam" ? "For example: Odisha Police SI, general studies and Odia, medium level" : "For example: Junior programmer at a state IT cell. I know PHP and MySQL and have 1 year of experience."} />
      </label>
      <div className="row" aria-label="Ready examples">
        {PRESETS.filter((p) => p.kind === type).map((p) => (
          <button key={p.label} type="button" className="btn small" onClick={() => setDetails(p.details)}>{p.label}</button>
        ))}
      </div>
      <label className="field">PDF (optional)
        <span>{type === "exam" ? "An old paper, a syllabus or your notes, up to 4 MB" : "Your resume or the job notice, up to 4 MB"}</span>
        <input className="in" type="file" name="file" accept="application/pdf,.pdf" />
      </label>
      {type === "exam" && (
        <div className="opts" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 16 }}>
          <label className="field">Questions
            <select className="in" name="count" ref={count} defaultValue="20" onChange={(e) => { if (minutes.current) minutes.current.value = e.target.value; }}>
              {[10, 20, 30, 50].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label className="field">Minutes<input className="in" name="minutes" type="number" min={5} max={180} defaultValue={20} ref={minutes} required /></label>
          <label className="field">Cut for a wrong answer
            <select className="in" name="negative" defaultValue="0.25">
              {["0", "0.25", "0.33", "0.5"].map((n) => <option key={n} value={n}>{n === "0" ? "No cut" : n}</option>)}
            </select>
          </label>
        </div>
      )}
      <p className="soft small">The free AI service may use what you send to improve its products. Remove your address, phone number and ID numbers from a PDF before you upload it.</p>
      {(off || error) && <p className="alert" role="alert">{error || off}</p>}
      {noMocks && <div><NeedMore why="need more mocks" /></div>}
      <button className="btn fill" disabled={busy || !!off}>{busy ? <span className="think">The AI is writing your mock. This can take a minute</span> : "Make my mock"}</button>
    </form>
  );
}
