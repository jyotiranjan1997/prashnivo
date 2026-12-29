import type { Metadata } from "next";
import Link from "next/link";
import { RecordTable } from "@/components/record-table";
import { pageUser } from "@/lib/auth";
import { records } from "@/lib/records";

export const metadata: Metadata = { title: "Records" };

export default async function Records() {
  const rows = await records(await pageUser("/records"));
  return (
    <main className="wrap page">
      <h1 style={{ marginBottom: 26 }}>Your records</h1>
      {rows.length ? <RecordTable rows={rows} manage /> : <p>No records yet. <Link href="/mocks">Take your first mock</Link>.</p>}
    </main>
  );
}
