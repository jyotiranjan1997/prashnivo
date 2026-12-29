"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { call, message } from "./client";
import { Icon } from "./icon";
import { Markdown } from "./markdown";

type Msg = { role: "user" | "assistant"; text: string };
const IDEAS = ["How do I start a mock?", "How do I answer \"Tell me about yourself\"?", "What is the SSC CGL Tier I pattern?"];

/** The AI helper that is on every page. Students continue their saved chat. A visitor's chat lives only on the page. */
export function ChatWidget({ user }: { user: boolean }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const loaded = useRef(!user);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [msgs, busy, open]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  async function show() {
    setOpen(true);
    if (loaded.current) return;
    loaded.current = true;
    try {
      const r = await call<{ messages: Msg[]; left: number | null }>("/api/chat", "GET");
      setMsgs((now) => [...r.messages, ...now]);
      setLeft(r.left);
    } catch (e) {
      loaded.current = false;
      setError(message(e));
    }
  }
  function close() {
    setOpen(false);
    opener.current?.focus();
  }
  async function send(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setError("");
    setText("");
    const before = msgs;
    setMsgs([...before, { role: "user", text: question }]);
    try {
      const r = await call<{ reply: string; left: number | null }>("/api/chat", "POST", { message: question, ...(user ? {} : { history: before.slice(-4) }) });
      setMsgs((m) => [...m, { role: "assistant", text: r.reply }]);
      setLeft(r.left);
    } catch (e) {
      setMsgs((m) => m.slice(0, -1));
      setText(question);
      setError(message(e));
    }
    setBusy(false);
  }

  return (
    <div className="helper no-print">
      {open && (
        <section className="helper-box" role="dialog" aria-label="AI helper" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          <header>
            <div><b>AI helper</b><p className="small">Ask about exams, interviews or this website</p></div>
            <button className="round" onClick={close} aria-label="Close the helper"><Icon name="close" /></button>
          </header>
          <div className="helper-msgs" ref={box} aria-live="polite">
            {!msgs.length && IDEAS.map((q) => <button key={q} className="pick" onClick={() => send(q)} disabled={busy}>{q}</button>)}
            {msgs.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.role === "user" ? m.text : <Markdown text={m.text} />}</div>)}
            {busy && <p className="soft think">Thinking</p>}
          </div>
          {error && <p className="alert small" role="alert">{error}{!user && <> <Link href="/signup">Sign up free</Link></>}</p>}
          <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
            <textarea ref={input} className="in" rows={1} aria-label="Your question" placeholder="Type your question" maxLength={user ? 3000 : 600} value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
            <button className="round send" disabled={busy || !text.trim()} aria-label="Send"><Icon name="send" /></button>
          </form>
          <p className="small soft helper-note">{user && left !== null ? `${left} questions left today. ` : ""}The AI can make mistakes.{user && <> <Link href="/chat">Open full page</Link></>}</p>
        </section>
      )}
      <button ref={opener} className="helper-open" onClick={() => (open ? close() : show())} aria-expanded={open}><Icon name="chat" size={24} /><span>Ask AI</span></button>
    </div>
  );
}
