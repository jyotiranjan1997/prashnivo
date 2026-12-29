import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminDefaults, StudentRow } from "@/components/admin";
import { aiReady } from "@/lib/ai";
import { pageUser } from "@/lib/auth";
import { attempts, users } from "@/lib/db";
import { defaultLimits, today } from "@/lib/limits";

export const metadata: Metadata = { title: "Admin" };

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const me = await pageUser("/admin");
  if (me.role !== "admin") notFound();
  const { q } = await searchParams;
  const find = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const like = { $regex: find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const c = await users();
  const day = today();
  const [d, total, taken, rows] = await Promise.all([
    defaultLimits(),
    c.countDocuments({ role: "student" }),
    (await attempts()).countDocuments({ userId: { $ne: null } }),
    c.find({ role: "student", ...(find ? { $or: [{ name: like }, { email: like }] } : {}) }).sort({ createdAt: -1 }).limit(200).toArray(),
  ]);
  return (
    <main className="wrap page">
      <h1>Admin</h1>
      <p className="soft num" style={{ marginTop: 8 }}>{total} {total === 1 ? "student" : "students"}, {taken} saved tests and interviews. AI is {aiReady() ? "on" : "off: add GEMINI_API_KEY in the server settings"}.</p>
      <section>
        <h2>Limits for every student</h2>
        <AdminDefaults mocks={d.mocks} chat={d.chat} />
      </section>
      <section>
        <h2>Students</h2>
        <form className="row" style={{ margin: "14px 0 18px" }}>
          <input className="in" style={{ maxWidth: 340, margin: 0 }} name="q" defaultValue={find} placeholder="Name or email" aria-label="Search students" />
          <button className="btn">Search</button>
        </form>
        <p className="soft small">Leave a limit empty to use the limit for every student.</p>
        <div className="scroll">
          <table className="table">
            <thead><tr><th>Student</th><th>Mocks used</th><th>AI today</th><th>Mock limit</th><th>AI a day</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <StudentRow key={String(r._id)} defaults={d} s={{ id: String(r._id), name: r.name, email: r.email, used: r.mocksUsed, chat: r.chatDay === day ? r.chatUsed : 0, mocks: r.mockLimit, chatLimit: r.chatLimit, blocked: r.blocked }} />
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <p style={{ marginTop: 14 }}>{find ? "No student matches this search." : "No student has signed up yet."}</p>}
        {rows.length === 200 && <p className="soft small" style={{ marginTop: 10 }}>Showing the newest 200. Search to find others.</p>}
      </section>
    </main>
  );
}
