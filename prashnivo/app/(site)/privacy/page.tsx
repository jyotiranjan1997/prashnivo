import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/sections";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated={SITE.updated}>
      <p>This page says what {SITE.name} stores about you, why, and how you can remove it.</p>
      <h2>What we store</h2>
      <ul>
        <li><b>Account:</b> your name, email and a protected (hashed) form of your password. We cannot read your password.</li>
        <li><b>Practice:</b> your mocks, answers, scores and interview reports.</li>
        <li><b>AI chat:</b> the questions you ask while logged in, and the answers.</li>
        <li><b>Usage:</b> how many mocks and AI questions you have used, and your internet (IP) address for up to a day, to stop misuse.</li>
      </ul>
      <p>A PDF you upload is read to make your mock and is not kept by us. The mock made from it is kept in your records.</p>
      <h2>Visitors without an account</h2>
      <p>A quick test is deleted after 24 hours if you do not sign up. We do not store a visitor&apos;s chat with the AI helper.</p>
      <h2>AI services</h2>
      <p>What you type to the AI, your interview answers and your PDF are sent to Google Gemini, or to Groq as a backup. On a free plan, these companies may use the content to improve their products. Do not send ID numbers, bank details, passwords or other private details.</p>
      <p>If you speak an answer, your browser turns the voice into text. In Chrome this uses a Google service. We receive only the text.</p>
      <h2>Other services</h2>
      <p>Your data is stored in a MongoDB database. The company that hosts the website handles the traffic. If you contact us on WhatsApp, WhatsApp&apos;s own privacy policy applies.</p>
      <h2>Cookies</h2>
      <p>We use one cookie to keep you logged in for 14 days, and one to remember a visitor&apos;s quick test for a day. We use no advertising cookies.</p>
      <h2>Who can see your data</h2>
      <p>You and the admin of {SITE.name}. We do not sell your data. We share it only with the services on this page, or when the law requires it.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Change your name or password under <Link href="/account">My account</Link>.</li>
        <li>Delete one record under <Link href="/records">Records</Link>, or clear your chat in the AI tutor.</li>
        <li>Delete your account under My account. This removes your account, records and chats for ever.</li>
        <li>For a copy of your data, a correction or a complaint, write to <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</li>
      </ul>
      <h2>Children</h2>
      <p>If you are under 18, ask a parent or guardian before you make an account.</p>
    </LegalPage>
  );
}
