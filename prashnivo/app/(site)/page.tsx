import Image from "next/image";
import Link from "next/link";
import { BubbleMark } from "@/components/art";
import { PaperList } from "@/components/catalogue-list";
import { Icon, type IconName } from "@/components/icon";
import { QuickStart } from "@/components/quick";
import { HelpBand } from "@/components/sections";
import { currentUser } from "@/lib/auth";
import { defaultLimits } from "@/lib/limits";
import dashboard from "@/public/dashboard.png";

const DOORS: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/exams", icon: "landmark", title: "Government exams", text: "OPSC ASO, SSC CGL, bank and more, with the pattern of each paper." },
  { href: "/it-developer", icon: "code", title: "IT developer", text: "NIC, NIELIT, bank IT officer and software company jobs." },
  { href: "/interviews/hr", icon: "people", title: "HR interview", text: "Tell me about yourself, strengths, salary and other common questions." },
  { href: "/create", icon: "create", title: "Any other exam or job", text: "Give details or a PDF, and the AI makes your mock." },
];

export default async function Home() {
  const [user, limits] = await Promise.all([currentUser(), defaultLimits()]);
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Sit the exam before exam day.</h1>
            <p className="lead">Timed government exam papers and AI interviews. Get your score, every answer explained, and a PDF to revise from.</p>
            <div className="row">
              <Link className="btn gold" href={user ? "/dashboard" : "/signup"}>{user ? "Open my dashboard" : `Sign up for ${limits.mocks} free mocks`}</Link>
              <Link className="btn ghost" href="/how-it-works">See how it works</Link>
            </div>
          </div>
          <QuickStart />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>What are you preparing for?</h2>
          <div className="doors">
            {DOORS.map((d) => (
              <Link key={d.href} href={d.href}><Icon name={d.icon} size={30} /><span><b>{d.title}</b>{d.text}</span><Icon name="next" /></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap duo shot-row">
          <div className="stack">
            <h2>Your own workspace after login</h2>
            <p>See your next step, your progress and your weak topics in one place. Every result and PDF stays in your records.</p>
            <p>On a phone it works like an app: add it to your home screen and use the buttons at the bottom.</p>
            <Link className="btn fill" href={user ? "/dashboard" : "/signup"}>{user ? "Open my dashboard" : "Create my free account"}</Link>
          </div>
          <Image className="shot" src={dashboard} alt="The Prashnivo dashboard with free mocks left, a progress chart and weak topics" sizes="(max-width: 900px) 92vw, 620px" placeholder="blur" />
        </div>
      </section>

      <section className="band" id="papers">
        <div className="wrap">
          <h2>Full papers, with real timing and negative marking</h2>
          <PaperList action={(_t, slug, title) => <Link className="btn" href={`/exams/${slug}`}>See pattern<span className="sr"> of {title}</span></Link>} />
        </div>
      </section>

      <section className="band tint" id="interviews">
        <div className="wrap duo">
          <div className="stack">
            <h2>An interviewer that listens and asks the next question</h2>
            <p>Practise HR, government IT, bank IT, officer and software company rounds. Speak or type your answers.</p>
            <p>At the end you get marks for every answer, what was missing, and a better answer to learn from.</p>
            <Link className="btn fill" href="/interviews">Choose an interview</Link>
          </div>
          <div className="talk" role="img" aria-label="Example of an interview: a question on a slow scholarship portal, an answer, and a follow-up question">
            <p className="them">A scholarship portal becomes very slow on the last date. How will you find the cause?</p>
            <p className="me">First I will check the slow query log and the server load, then add an index or cache where it is needed.</p>
            <p className="them">What will you do if the database itself is the limit?</p>
            <p className="mark"><b>Example feedback:</b> good order of steps. Add a queue for form submissions.</p>
          </div>
        </div>
      </section>

      {!user && (
        <section className="band end">
          <div className="wrap duo">
            <div className="stack">
              <h2>Start with one mock today</h2>
              <p>{limits.mocks} full mocks and {limits.chat} AI questions a day are free. No card is needed.</p>
              <Link className="btn gold" href="/signup">Create my account</Link>
            </div>
            <div className="hide-s" style={{ maxWidth: 270, width: "100%", justifySelf: "center" }}><BubbleMark /></div>
          </div>
        </section>
      )}
      <HelpBand />
    </main>
  );
}
