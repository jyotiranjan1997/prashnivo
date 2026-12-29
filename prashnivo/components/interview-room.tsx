"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Turn } from "@/lib/types";
import { call, message } from "./client";

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
  onend: () => void;
  onerror: (e: { error: string }) => void;
  start(): void;
  stop(): void;
};
const recognition = () => {
  const w = window as unknown as Record<string, new () => Recognition>;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
};
const never = () => () => {};

export function InterviewRoom({ id, title, total, turns: first, scoring: wasScoring }: { id: string; title: string; total: number; turns: Turn[]; scoring: boolean }) {
  const router = useRouter();
  const [turns, setTurns] = useState(first);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [scoring, setScoring] = useState(wasScoring);
  const [error, setError] = useState("");
  const [voice, setVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const mic = useRef<Recognition | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const canListen = useSyncExternalStore(never, () => !!recognition(), () => false);
  const canSpeak = useSyncExternalStore(never, () => "speechSynthesis" in window, () => false);
  const i = turns.length - 1;
  const turn = turns[i];

  const speak = useCallback((t: Turn) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance([t.say, t.q].filter(Boolean).join(" "));
    u.lang = "en-IN";
    speechSynthesis.speak(u);
  }, []);
  useEffect(() => () => {
    mic.current?.stop();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }, []);

  const send = useCallback(async (data: Record<string, unknown>) => {
    setBusy(true);
    setError("");
    mic.current?.stop();
    const ends = data.action !== "answer" || data.index === total - 1;
    if (ends) setScoring(true);
    try {
      const r = await call<{ done?: boolean; next?: { say?: string; q: string } }>(`/api/interviews/${id}`, "POST", data);
      if (r.done) return router.replace(`/result/${id}`);
      const next: Turn = { ...r.next!, a: null };
      setTurns((all) => [...all.map((t) => (t.a === null ? { ...t, a: String(data.answer) } : t)), next]);
      setText("");
      setBusy(false);
      if (voice) speak(next);
      heading.current?.focus();
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }, [id, router, speak, total, voice]);

  // The answers are saved, so scoring starts again by itself when the page is opened.
  useEffect(() => {
    if (wasScoring && !started.current) {
      started.current = true;
      void send({ action: "score" });
    }
  }, [wasScoring, send]);

  function listen() {
    if (listening) return mic.current?.stop();
    const r = new (recognition())();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e) => {
      let heard = "";
      for (let k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) heard += e.results[k][0].transcript;
      if (heard) setText((t) => (t.trim() ? `${t.trim()} ${heard.trim()}` : heard.trim()));
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed") setError("The microphone is blocked. Allow it in your browser, or type your answer.");
    };
    mic.current = r;
    r.start();
    setListening(true);
  }

  if (scoring) {
    return (
      <main className="narrow page stack" style={{ paddingTop: "18vh" }}>
        <h1>{busy ? <span className="think">Scoring your interview</span> : "Your answers are saved"}</h1>
        {busy ? <p className="soft">This takes up to a minute. You will see marks and a better answer for each question.</p> : (
          <>
            <p className="alert" role="alert">{error || "The interview is not scored yet."}</p>
            <div className="row">
              <button className="btn fill" onClick={() => send({ action: "score" })}>Score it again</button>
              <Link className="btn" href="/dashboard">Later</Link>
            </div>
          </>
        )}
      </main>
    );
  }

  return (
    <>
      <div className="bar-top">
        <div className="wrap">
          <div className="t">{title}</div>
          <span className="num">Question {i + 1} of {total}</span>
          {i > 0 && <button className="btn gold small" disabled={busy} onClick={() => send({ action: "finish" })}>Finish now</button>}
        </div>
      </div>
      <main className="narrow page">
        {turn.say && <p className="soft" style={{ marginBottom: 12 }}>{turn.say}</p>}
        <h1 ref={heading} tabIndex={-1} style={{ fontSize: "clamp(26px, 4vw, 36px)", lineHeight: 1.22, outline: "none", boxShadow: "none" }}>{turn.q}</h1>
        {canSpeak && (
          <div className="row" style={{ marginTop: 14 }}>
            <button className="btn small" onClick={() => speak(turn)}>Read it to me</button>
            <label className="row small" style={{ gap: 8 }}><input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} />Read every question</label>
          </div>
        )}
        <form className="stack" style={{ marginTop: 30 }} onSubmit={(e) => { e.preventDefault(); if (text.trim()) send({ action: "answer", index: i, answer: text.trim() }); }}>
          <label className="field">Your answer
            <textarea className="in" style={{ minHeight: 210 }} value={text} onChange={(e) => setText(e.target.value)} maxLength={4000} disabled={busy} />
          </label>
          {error && <p className="alert" role="alert">{error}</p>}
          <div className="row">
            <button className="btn fill" disabled={busy || !text.trim()}>{busy ? <span className="think">The interviewer is thinking</span> : i === total - 1 ? "Finish and get my score" : "Send answer"}</button>
            {canListen && <button type="button" className="btn" aria-pressed={listening} onClick={listen} disabled={busy}>{listening ? "Stop listening" : "Speak my answer"}</button>}
            <button type="button" className="link" disabled={busy} onClick={() => send({ action: "answer", index: i, answer: "" })}>Skip this question</button>
          </div>
        </form>
        {i > 0 && (
          <details style={{ marginTop: 44 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>Earlier questions</summary>
            {turns.slice(0, -1).map((t, k) => (
              <div key={k} className="rev"><p><b>{t.q}</b></p><p className="pre soft">{t.a || "Skipped"}</p></div>
            ))}
          </details>
        )}
      </main>
    </>
  );
}
