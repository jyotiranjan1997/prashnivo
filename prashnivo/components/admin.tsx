"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, message } from "./client";

export function AdminDefaults({ mocks, chat }: { mocks: number; chat: number }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  return (
    <form className="row" style={{ marginTop: 14, alignItems: "end" }} onSubmit={async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.currentTarget));
      try {
        await call("/api/admin", "PATCH", { action: "defaults", ...d });
        setNote("Saved");
        router.refresh();
      } catch (err) {
        setNote(message(err));
      }
    }}>
      <label className="field">Free mocks<input className="in" type="number" min={0} name="mocks" defaultValue={mocks} required style={{ width: 150 }} /></label>
      <label className="field">AI questions a day<input className="in" type="number" min={0} name="chat" defaultValue={chat} required style={{ width: 170 }} /></label>
      <button className="btn fill">Save</button>
      <span role="status">{note}</span>
    </form>
  );
}

type Student = { id: string; name: string; email: string; used: number; chat: number; mocks: number | null; chatLimit: number | null; blocked: boolean };

export function StudentRow({ s, defaults }: { s: Student; defaults: { mocks: number; chat: number } }) {
  const router = useRouter();
  const [mocks, setMocks] = useState(s.mocks?.toString() ?? "");
  const [chat, setChat] = useState(s.chatLimit?.toString() ?? "");
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const send = async (data: Record<string, unknown>, done: string) => {
    try {
      const r = await call<{ password?: string }>("/api/admin", "PATCH", { id: s.id, ...data });
      setNote(r.password ? `New password: ${r.password} (shown only once)` : done);
      router.refresh();
    } catch (e) {
      setNote(message(e));
    }
    setSure(false);
  };
  const cell = { margin: 0, width: 90, minHeight: 42 };
  return (
    <tr>
      <td><b>{s.name}</b> {s.blocked && <span className="tag no">Blocked</span>}<br /><span className="small soft">{s.email}</span>{note && <><br /><span role="status" className="tag gold" style={{ whiteSpace: "normal" }}>{note}</span></>}</td>
      <td className="num">{s.used}</td>
      <td className="num">{s.chat}</td>
      <td><input className="in" style={cell} type="number" min={0} aria-label={`Mock limit for ${s.name}`} placeholder={String(defaults.mocks)} value={mocks} onChange={(e) => setMocks(e.target.value)} /></td>
      <td><input className="in" style={cell} type="number" min={0} aria-label={`AI questions a day for ${s.name}`} placeholder={String(defaults.chat)} value={chat} onChange={(e) => setChat(e.target.value)} /></td>
      <td>
        <div className="row" style={{ gap: "4px 14px" }}>
          <button className="btn small" onClick={() => send({ action: "limits", mocks, chat }, "Limits saved")}>Save</button>
          <button className="link" onClick={() => (sure ? send({ action: "password" }, "") : setSure(true))}>{sure ? "Yes, reset it" : "Reset password"}</button>
          <button className="link" onClick={() => send({ action: "block", blocked: !s.blocked }, s.blocked ? "Unblocked" : "Blocked")}>{s.blocked ? "Unblock" : "Block"}</button>
        </div>
      </td>
    </tr>
  );
}
