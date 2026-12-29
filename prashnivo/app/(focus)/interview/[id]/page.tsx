import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { InterviewRoom } from "@/components/interview-room";
import { pageUser } from "@/lib/auth";
import { ownAttempt } from "@/lib/exam";

export const metadata: Metadata = { title: "Interview" };

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await pageUser(`/interview/${id}`);
  const a = await ownAttempt(id);
  if (!a || a.kind !== "interview") notFound();
  if (a.status === "submitted") redirect(`/result/${id}`);
  return <InterviewRoom id={id} title={a.title} total={a.plan.length} turns={a.turns} scoring={a.status === "scoring"} />;
}
