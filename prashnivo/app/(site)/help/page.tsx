import type { Metadata } from "next";
import Link from "next/link";
import { HelpBand, PageHead } from "@/components/sections";
import { defaultLimits } from "@/lib/limits";

export const metadata: Metadata = { title: "Help" };

export default async function Help() {
  const d = await defaultLimits();
  const faq: [string, React.ReactNode][] = [
    ["What is free?", <>The 15-question quick test is always free. An account also gives {d.mocks} full mocks and {d.chat} AI questions a day. Exams, interviews and your own mocks all count as mocks.</>],
    ["How do I get more mocks?", <>Message us on WhatsApp with your account email. The admin can raise your limit.</>],
    ["I forgot my password", <>Message us on WhatsApp. The admin gives you a new password. Change it under <Link href="/account">My account</Link> after you log in.</>],
    ["My internet stopped during a test", <>Keep the page open. Your answers are saved when you are back online. If you closed it, open the test again from the dashboard. The clock keeps running.</>],
    ["The microphone does not work", <>Use Chrome, and allow the microphone when the browser asks. You can always type your answer.</>],
    ["Where is my PDF?", <>Open <Link href="/records">Records and PDFs</Link>. Every finished mock can be downloaded again.</>],
    ["An answer looks wrong", <>Send us the question number and a screenshot. Mocks written by the AI can have mistakes.</>],
    ["Can I use it like an app?", <>Yes. On Android, open the site in Chrome, tap the three dots and choose Add to Home screen. On iPhone, open it in Safari, tap Share and choose Add to Home Screen.</>],
    ["Does the interview score mean I will pass?", <>No. It is practice feedback from an AI. Use it to improve, not to predict a result.</>],
  ];
  return (
    <main>
      <PageHead title="Help"><p>Quick answers first. If you are still stuck, a person will help you.</p></PageHead>
      <section className="narrow part faq">
        {faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        <p style={{ marginTop: 24 }}>For full instructions, read <Link href="/how-it-works">the step-by-step guide</Link>.</p>
      </section>
      <HelpBand />
    </main>
  );
}
