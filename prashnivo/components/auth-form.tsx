"use client";
import Link from "next/link";
import { useState } from "react";
import { whatsapp } from "@/lib/site";
import { BubbleMark } from "./art";
import { call, message } from "./client";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signup = mode === "signup";
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await call(`/api/auth/${mode}`, "POST", Object.fromEntries(new FormData(e.currentTarget)));
      // A full page load, so that no page cached for a visitor is shown.
      window.location.assign(next);
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return (
    <main className="gate">
      <div className="art"><BubbleMark /></div>
      <div className="form">
        <form className="stack" onSubmit={submit}>
          <h1 style={{ fontSize: 38 }}>{signup ? "Create your account" : "Log in"}</h1>
          {signup && <label className="field">Your name<input className="in" name="name" autoComplete="name" required maxLength={60} /></label>}
          <label className="field">Email<input className="in" name="email" type="email" autoComplete="email" required /></label>
          <label className="field">Password{signup && <span>8 or more characters</span>}
            <input className="in" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required />
          </label>
          {error && <p className="alert" role="alert">{error}</p>}
          {signup && <p className="soft small">By creating an account you accept the <Link href="/terms">terms</Link> and the <Link href="/privacy">privacy policy</Link>.</p>}
          <button className="btn fill" style={{ width: "100%" }} disabled={busy}>{busy ? "Please wait" : signup ? "Create account" : "Log in"}</button>
          <p>
            {signup ? "Already have an account? " : "New here? "}
            <Link href={`/${signup ? "login" : "signup"}?next=${encodeURIComponent(next)}`}>{signup ? "Log in" : "Create a free account"}</Link>
          </p>
          {!signup && <p className="soft small">Forgot your password? <a href={whatsapp("Hello, I forgot my Prashnivo password. My account email is: ")} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>.</p>}
        </form>
      </div>
    </main>
  );
}
