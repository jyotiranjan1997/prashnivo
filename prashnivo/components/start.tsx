"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, message } from "./client";
import { NeedMore } from "./contact-links";

/** Starts a mock from the catalogue. It asks once, because each start uses one mock. */
export function StartMock({ type, slug, title, left }: { type: "exam" | "interview"; slug: string; title: string; left: number | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start() {
    setBusy(true);
    setError("");
    try {
      const { id } = await call<{ id: string }>("/api/mocks", "POST", { type, slug });
      router.push(`/${type}/${id}`);
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}>Start<span className="sr"> {title}</span></button>
      {open && (
        <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={() => setOpen(false)}>
          <div className="stack">
            <h3>Start {title}?</h3>
            {left === 0 ? (
              <><p>You have used all your free mocks.</p><NeedMore why="need more mocks" /></>
            ) : (
              <p>
                {type === "exam" ? "The clock starts now and keeps running if you close the page." : "There are 8 questions. You can type or speak your answers, and there is no time limit."}
                {left !== null && ` This uses 1 of your ${left} remaining ${left === 1 ? "mock" : "mocks"}.`}
              </p>
            )}
            {error && <p className="alert" role="alert">{error}</p>}
            <div className="row">
              {left !== 0 && <button className="btn fill" onClick={start} disabled={busy}>{busy ? "Opening" : "Start now"}</button>}
              <button className="btn" onClick={() => setOpen(false)}>Not now</button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}

export function BeginButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      {error && <p className="alert" role="alert">{error}</p>}
      <button className="btn fill" disabled={busy} onClick={async () => {
        setBusy(true);
        try {
          await call(`/api/attempts/${id}`, "PATCH", { action: "start" });
          router.refresh();
        } catch (e) {
          setError(message(e));
          setBusy(false);
        }
      }}>{busy ? "Starting" : "Start the test"}</button>
    </>
  );
}

export function DeleteRecord({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");
  if (!sure) return <button className="link" onClick={() => setSure(true)}>Delete<span className="sr"> {title}</span></button>;
  return (
    <span className="row">
      {error && <span role="alert">{error}</span>}
      <button className="btn danger small" onClick={async () => {
        try {
          await call(`/api/attempts/${id}`, "DELETE");
          router.refresh();
        } catch (e) {
          setError(message(e));
        }
      }}>Delete for ever</button>
      <button className="link" onClick={() => setSure(false)}>Keep</button>
    </span>
  );
}
