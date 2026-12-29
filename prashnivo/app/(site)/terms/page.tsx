import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/sections";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Terms() {
  return (
    <LegalPage title="Terms and conditions" updated={SITE.updated}>
      <p>These terms apply when you use {SITE.name}, built and run by {SITE.developer}. By using the website you accept them.</p>
      <h2>What the service is</h2>
      <p>{SITE.name} gives practice exams, practice interviews and an AI helper. It is not linked to OPSC, SSC, IBPS, NIC, UPSC or any other exam board, bank or employer. We do not sell or share real or leaked papers.</p>
      <h2>No promise of a result</h2>
      <p>Scores and feedback are for practice only. We do not promise selection, a job or a rank. Patterns, dates and current affairs can change, so check the official notification.</p>
      <h2>AI content</h2>
      <p>The AI helper, AI interviews and mocks made by the AI can be wrong or incomplete. Check important facts before you depend on them.</p>
      <h2>Your account</h2>
      <ul>
        <li>Give your real email address, and keep your password private.</li>
        <li>One person should use one account. Do not make many accounts to get more free mocks.</li>
        <li>If you are under 18, use the website with the permission of a parent or guardian.</li>
      </ul>
      <h2>Free limits</h2>
      <p>Free mocks and AI questions are limited. The admin can change the limits, and can block an account that breaks these terms.</p>
      <h2>What you must not do</h2>
      <ul>
        <li>Upload a PDF that you have no right to use, or that holds another person&apos;s private details.</li>
        <li>Attack the website, copy it with automatic tools, or try to see another person&apos;s data.</li>
        <li>Use the website in a real exam or interview, where outside help is not allowed.</li>
      </ul>
      <h2>Your content and ours</h2>
      <p>Your answers and uploads stay yours. You allow us to process them so that the service works. The design, code and question sets of {SITE.name} may not be copied or sold without permission.</p>
      <h2>Availability</h2>
      <p>The website is offered as it is. It can be slow, change or stop, and the free AI service can reach its daily limit. As far as the law allows, we are not responsible for loss that comes from using it.</p>
      <h2>Changes and law</h2>
      <p>We may update these terms and will change the date at the top. The laws of India apply. How we use your data is in the <Link href="/privacy">privacy policy</Link>.</p>
    </LegalPage>
  );
}
