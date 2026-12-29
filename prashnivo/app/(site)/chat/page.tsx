import type { Metadata } from "next";
import { ChatBox } from "@/components/chat-box";
import { aiReady } from "@/lib/ai";
import { pageUser } from "@/lib/auth";
import { chats } from "@/lib/db";
import { usage } from "@/lib/limits";

export const metadata: Metadata = { title: "AI tutor" };

export default async function Chat({ searchParams }: { searchParams: Promise<{ ask?: string | string[] }> }) {
  const { ask } = await searchParams;
  const user = await pageUser("/chat");
  const [u, history] = await Promise.all([usage(user), (await chats()).find({ userId: user._id }).sort({ at: -1 }).limit(60).toArray()]);
  return (
    <ChatBox
      first={history.reverse().map((m) => ({ role: m.role, text: m.text }))}
      left={u.unlimited ? null : Math.max(0, u.chatLimit - u.chatUsed)}
      draft={typeof ask === "string" ? ask.slice(0, 3000) : ""}
      off={!aiReady()}
    />
  );
}
