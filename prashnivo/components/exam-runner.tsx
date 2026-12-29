"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { call, message } from "./client";

type Props = {
  id: string;
  title: string;
  sections: string[];
  windows: { from: number; to: number }[] | null;
  questions: { q: string; o: string[]; s: number }[];
  saved: (number | null)[];
  endsAt: number;
  serverNow: number;
};

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const [h, m, sec] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
  return `${h ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export function ExamRunner({ id, title, sections, windows, questions, saved, endsAt, serverNow }: Props) {
  const router = useRouter();
  const [now, setNow] = useState(serverNow);
  const [answers, setAnswers] = useState(saved);
  const openAt = (t: number) => (windows ? Math.max(0, windows.findLastIndex((w) => t >= w.from)) : -1);
  const [i, setI] = useState(() => Math.max(0, questions.findIndex((q) => (windows ? q.s === openAt(serverNow) : true))));
  const [flags, setFlags] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<"saved" | "saving" | "offline">("saved");
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = useRef(saved);
  const dirty = useRef(false);
  const sending = useRef(false);
  const ended = useRef(false);

  // The clock follows the server, not the clock of the phone or computer.
  useEffect(() => {
    const shift = serverNow - Date.now();
    const t = setInterval(() => setNow(Date.now() + shift), 500);
    return () => clearInterval(t);
  }, [serverNow]);

  // One save at a time, always with the newest answers, so an old save cannot replace a new one.
  const save = useCallback(async () => {
    if (sending.current || ended.current || !dirty.current) return;
    sending.current = true;
    dirty.current = false;
    setStatus("saving");
    try {
      const r = await call<{ submitted: boolean }>(`/api/attempts/${id}`, "PATCH", { action: "save", answers: latest.current });
      if (r.submitted) return router.replace(`/result/${id}`);
      setStatus(dirty.current ? "saving" : "saved");
    } catch {
      dirty.current = true;
      setStatus("offline");
    } finally {
      sending.current = false;
    }
  }, [id, router]);
  useEffect(() => {
    const t = setInterval(save, 1500);
    return () => clearInterval(t);
  }, [save]);

  const submit = useCallback(async () => {
    if (ended.current) return;
    ended.current = true;
    setEnding(true);
    setError("");
    try {
      await call(`/api/attempts/${id}`, "PATCH", { action: "submit", answers: latest.current });
      router.replace(`/result/${id}`);
    } catch (e) {
      ended.current = false;
      setEnding(false);
      setError(message(e));
    }
  }, [id, router]);

  const over = now >= endsAt;
  useEffect(() => {
    if (!over) return;
    submit();
    const t = setInterval(submit, 5000);
    return () => clearInterval(t);
  }, [over, submit]);

  // Move to the next section when its time begins.
  const open = openAt(now);
  useEffect(() => {
    if (open >= 0) setI((k) => (questions[k].s === open ? k : questions.findIndex((q) => q.s === open)));
  }, [open, questions]);

  const answer = (v: number | null) => {
    if (over) return;
    const next = latest.current.map((a, k) => (k === i ? v : a));
    latest.current = next;
    dirty.current = true;
    setAnswers(next);
    setStatus("saving");
  };
  const canOpen = (k: number) => k >= 0 && k < questions.length && (open < 0 || questions[k].s === open);
  const go = (k: number) => {
    if (canOpen(k)) setI(k);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (dialog.current?.open || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
      else if (/^[1-4]$/.test(e.key) && Number(e.key) <= questions[i].o.length) answer(Number(e.key) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const q = questions[i];
  const done = answers.filter((a) => a !== null).length;
  const left = (windows && open >= 0 ? windows[open].to : endsAt) - now;
  const lastSection = !windows || open === windows.length - 1;
  const toggleFlag = () => setFlags((f) => {
    const n = new Set(f);
    if (!n.delete(i)) n.add(i);
    return n;
  });

  return (
    <>
      <div className="bar-top">
        <div className="wrap">
          <div className="t">{title}</div>
          <div className="small hide-s" role="status">{status === "offline" ? "Not saved. Trying again" : status === "saving" ? "Saving" : "Saved"}</div>
          <div className={`clock ${left < 60_000 ? "late" : ""}`} aria-label={`Time left: ${clock(left)}`}>{clock(left)}</div>
          <button className="btn gold small" onClick={() => dialog.current?.showModal()}>Submit</button>
        </div>
      </div>
      <main className="wrap run">
        <div>
          {sections.length > 1 && (
            <div className="tabs">
              {sections.map((s, k) => (
                <button key={s} className={`btn small ${q.s === k ? "fill" : ""}`} disabled={!!windows && open !== k} onClick={() => go(questions.findIndex((x) => x.s === k))}>{s}</button>
              ))}
            </div>
          )}
          <p className="soft">Question {i + 1} of {questions.length}</p>
          <h1 className="q" style={{ letterSpacing: 0, textWrap: "wrap" }}>{q.q}</h1>
          <div className="opts" role="radiogroup" aria-label="Options">
            {q.o.map((o, k) => (
              <button key={k} role="radio" aria-checked={answers[i] === k} className="pick" onClick={() => answer(k)}>
                <span className="bub" aria-hidden="true">{"ABCD"[k]}</span><span>{o}</span>
              </button>
            ))}
          </div>
          <div className="row" style={{ marginTop: 24 }}>
            <button className="btn" onClick={() => go(i - 1)} disabled={!canOpen(i - 1)}>Previous</button>
            <button className="btn fill" onClick={() => go(i + 1)} disabled={!canOpen(i + 1)}>Next</button>
            <button className="btn" aria-pressed={flags.has(i)} onClick={toggleFlag}>{flags.has(i) ? "Remove mark" : "Mark for review"}</button>
            <button className="link" onClick={() => answer(null)} disabled={answers[i] === null}>Clear answer</button>
          </div>
          {status === "offline" && <p className="alert" style={{ marginTop: 20 }} role="alert">No connection. Keep this page open: your answers will be saved when you are back online.</p>}
          {error && !dialog.current?.open && <p className="alert" style={{ marginTop: 20 }} role="alert">{error}</p>}
        </div>
        <aside className="stack" aria-label="All questions">
          <p><b>{done}</b> of {questions.length} answered</p>
          {sections.map((s, k) => (
            <div key={s}>
              {sections.length > 1 && <p className="small soft" style={{ marginBottom: 8 }}>{s}</p>}
              <div className="pal">
                {questions.map((x, n) => x.s === k && (
                  <button key={n} disabled={!canOpen(n)} onClick={() => go(n)} aria-current={n === i ? "true" : undefined}
                    aria-label={`Question ${n + 1}, ${answers[n] === null ? "not answered" : "answered"}${flags.has(n) ? ", marked" : ""}`}
                    className={`${answers[n] !== null ? "done" : ""} ${flags.has(n) ? "flag" : ""} ${n === i ? "now" : ""}`}>{n + 1}</button>
                ))}
              </div>
            </div>
          ))}
        </aside>
      </main>
      <dialog ref={dialog}>
        <div className="stack">
          <h3>Submit your test?</h3>
          <p>You answered {done} of {questions.length} questions.{flags.size > 0 && ` ${flags.size} marked for review.`} {lastSection ? "" : "The later sections will be left blank. "}You cannot change answers after this.</p>
          {error && <p className="alert" role="alert">{error}</p>}
          <div className="row">
            <button className="btn fill" onClick={submit} disabled={ending}>{ending ? "Submitting" : "Submit"}</button>
            <button className="btn" onClick={() => dialog.current?.close()}>Keep working</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
