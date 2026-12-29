import Link from "next/link";

export default function NotFound() {
  return (
    <main className="narrow page stack" style={{ paddingTop: "18vh" }}>
      <h1>This page was not found</h1>
      <p>The link may be old, or it belongs to another account.</p>
      <Link className="btn fill" href="/dashboard">Go to my dashboard</Link>
    </main>
  );
}
