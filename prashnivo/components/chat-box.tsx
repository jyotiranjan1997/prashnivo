"use client";
import { useEffect, useRef, useState } from "react";
import { call, message } from "./client";
import { Markdown } from "./markdown";

type Msg = { role: "user" | "assistant"; text: string };
const IDEAS = ["Explain probability with two dice, step by step", "What is the difference between Articles 32 and 226?", "How do I answer \"Tell me about yourself\"?", "Make a 7-day plan for reasoning and maths"];

export function ChatBox({ first, left: firstLeft, draft, off }: { first: Msg[]; left: number | null; draft: string; off: boolean }) {
  const [msgs, setMsgs] = useState(first);
  const [left, setLeft] = useState(firstLeft);
  const [text, setText] = useState(draft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs, busy]);

  async function send(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setError("");
    setText("");
    setMsgs((m) => [...m, { role: "user", text: question }]);
    try {
      const r = await call<{ reply: string; left: number | null }>("/api/chat", "POST", { message: question });
      setMsgs((m) => [...m, { role: "assistant", text: r.reply }]);
      setLeft(r.left);
    } catch (e) {
      // Give the question back, so that nothing has to be typed again.
      setMsgs((m) => m.slice(0, -1));
      setText(question);
      setError(message(e));
    }
    setBusy(false);
  }
  const blocked = off || left === 0;
  return (
    <main className="narrow chat">
      <h1 className={msgs.length ? "sr" : undefined} style={{ marginTop: 44 }}>Ask the AI tutor</h1>
      <div className="msgs" aria-live="polite">
        {!msgs.length && (
          <>
            <p>Ask about any topic, question or interview answer. You can write in English, Hindi or Odia.</p>
            <div className="opts">{IDEAS.map((q) => <button key={q} className="pick" disabled={blocked} onClick={() => send(q)}>{q}</button>)}</div>
          </>
        )}
        {msgs.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.role === "user" ? m.text : <Markdown text={m.text} />}</div>)}
        {busy && <p className="soft think">Thinking</p>}
        <div ref={end} style={{ scrollMarginBottom: 160 }} />
      </div>
      <div className="ask">
        {error && <p className="alert" style={{ marginBottom: 10 }} role="alert">{error}</p>}
        {off && <p className="note" style={{ marginBottom: 10 }}>The AI is not set up yet. The admin needs to add a free Gemini key.</p>}
        <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <textarea className="in" aria-label="Your question" placeholder={left === 0 ? "No questions left today" : "Type your question"} rows={1} maxLength={3000} value={text} disabled={blocked}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
          <button className="btn fill" disabled={busy || blocked || !text.trim()}>Ask</button>
        </form>
        <div className="row between small soft" style={{ marginTop: 6 }}>
          <span>{left === null ? "No limit for the admin." : `${left} questions left today.`} The AI can make mistakes.</span>
          {msgs.length > 0 && !busy && <button className="link" style={{ padding: 0 }} onClick={async () => { try { await call("/api/chat", "DELETE"); setMsgs([]); } catch (e) { setError(message(e)); } }}>Clear chat</button>}
        </div>
      </div>
    </main>
  );
}
