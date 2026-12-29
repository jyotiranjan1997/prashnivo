import type { Metadata } from "next";
import { CreateForm } from "@/components/create-form";
import { aiReady } from "@/lib/ai";
import { pageUser } from "@/lib/auth";
import { usage } from "@/lib/limits";

export const metadata: Metadata = { title: "Make my own mock" };

export default async function Create({ searchParams }: { searchParams: Promise<{ details?: string | string[]; type?: string | string[] }> }) {
  const { details, type } = await searchParams;
  const start = { details: typeof details === "string" ? details.slice(0, 6000) : "", type: type === "interview" ? ("interview" as const) : ("exam" as const) };
  const back = `/create?${new URLSearchParams(start)}`;
  const u = await usage(await pageUser(back));
  const left = u.mockLimit - u.mocksUsed;
  const off = !aiReady()
    ? "The AI is not set up yet. The admin needs to add a free Gemini key."
    : !u.unlimited && left <= 0
      ? "You have used all your free mocks."
      : "";
  return (
    <main className="narrow page">
      <h1>Make my own mock</h1>
      <p className="soft" style={{ margin: "10px 0 28px" }}>
        Give the details, a PDF, or both.{!u.unlimited && left > 0 && ` This uses 1 of your ${left} remaining ${left === 1 ? "mock" : "mocks"}.`}
      </p>
      <CreateForm key={back} off={off} noMocks={!u.unlimited && left <= 0} {...start} />
    </main>
  );
}
