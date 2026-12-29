"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, message } from "./client";

function useSend() {
  const [state, setState] = useState<{ busy?: boolean; error?: string; done?: string }>({});
  const send = async (fn: () => Promise<unknown>, done: string) => {
    setState({ busy: true });
    try {
      await fn();
      setState({ done });
    } catch (e) {
      setState({ error: message(e) });
    }
  };
  const view = state.error ? <p className="alert" role="alert">{state.error}</p> : state.done ? <p role="status"><span className="tag ok">{state.done}</span></p> : null;
  return { send, busy: state.busy, view };
}

export function AccountForms({ name, admin }: { name: string; admin: boolean }) {
  const router = useRouter();
  const [a, b, c] = [useSend(), useSend(), useSend()];
  const data = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    return Object.fromEntries(new FormData(e.currentTarget));
  };
  return (
    <>
      <section>
        <form className="stack" onSubmit={(e) => { const d = data(e); a.send(async () => { await call("/api/account", "PATCH", d); router.refresh(); }, "Name saved"); }}>
          <h2>Name</h2>
          <label className="field">Your name<input className="in" name="name" defaultValue={name} required maxLength={60} autoComplete="name" /></label>
          {a.view}
          <button className="btn" disabled={a.busy}>Save name</button>
        </form>
      </section>
      <section className="stack">
        <h2>Log out</h2>
        <button className="btn" onClick={async () => { await call("/api/auth/logout").catch(() => {}); window.location.assign("/"); }}>Log out on this device</button>
      </section>
      {!admin && (
        <>
          <section>
            <form className="stack" onSubmit={(e) => { const f = e.currentTarget; const d = data(e); b.send(async () => { await call("/api/account", "PATCH", d); f.reset(); }, "Password changed. Other devices are logged out."); }}>
              <h2>Password</h2>
              <label className="field">Current password<input className="in" type="password" name="current" autoComplete="current-password" required /></label>
              <label className="field">New password<span>8 or more characters</span><input className="in" type="password" name="password" autoComplete="new-password" minLength={8} required /></label>
              {b.view}
              <button className="btn" disabled={b.busy}>Change password</button>
            </form>
          </section>
          <section>
            <form className="stack" onSubmit={(e) => { const d = data(e); c.send(async () => { await call("/api/account", "DELETE", d); window.location.assign("/"); }, "Deleted"); }}>
              <h2>Delete account</h2>
              <p>This removes your account, records and chats for ever.</p>
              <label className="field">Current password<input className="in" type="password" name="current" autoComplete="current-password" required /></label>
              {c.view}
              <button className="btn danger" disabled={c.busy}>Delete my account</button>
            </form>
          </section>
        </>
      )}
    </>
  );
}
