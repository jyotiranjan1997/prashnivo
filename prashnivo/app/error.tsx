"use client";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  return (
    <main className="narrow page stack" style={{ paddingTop: "18vh" }}>
      <h1>This page could not load</h1>
      <p>Your saved answers are safe. Please try again in a moment.</p>
      {process.env.NODE_ENV === "development" && <p className="alert">{error.message}</p>}
      <button className="btn fill" onClick={() => window.location.reload()}>Try again</button>
    </main>
  );
}
