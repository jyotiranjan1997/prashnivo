"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SITE, whatsapp } from "@/lib/site";
import { Logo } from "./art";
import { ChatWidget } from "./chat-widget";
import { call } from "./client";
import { Icon, WhatsAppIcon, type IconName } from "./icon";

export type ShellUser = { name: string; email: string; admin: boolean; left: number | null; limit: number };
type Item = { href: string; label: string; icon: IconName; short?: string };

const PUBLIC: Item[] = [
  { href: "/exams", label: "Government exams", icon: "landmark", short: "Exams" },
  { href: "/it-developer", label: "IT developer", icon: "code" },
  { href: "/interviews", label: "Interviews", icon: "mic" },
  { href: "/how-it-works", label: "How it works", icon: "guide", short: "Guide" },
  { href: "/about", label: "About", icon: "people" },
  { href: "/contact", label: "Contact", icon: "phone" },
];
const WORK: Item[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard", short: "Home" },
  { href: "/mocks", label: "Mock exams", icon: "exam", short: "Exams" },
  { href: "/mocks/interviews", label: "AI interviews", icon: "mic", short: "Interview" },
  { href: "/create", label: "Make my own", icon: "create" },
  { href: "/chat", label: "AI tutor", icon: "chat", short: "Tutor" },
  { href: "/records", label: "Records and PDFs", icon: "records" },
];
const LEARN: Item[] = [
  { href: "/exams", label: "Exam patterns", icon: "landmark" },
  { href: "/it-developer", label: "IT developer path", icon: "code" },
  { href: "/interviews", label: "Interview guides", icon: "people" },
  { href: "/how-it-works", label: "Step by step", icon: "guide" },
];
const MORE: Item[] = [
  { href: "/help", label: "Help", icon: "help" },
  { href: "/account", label: "My account", icon: "user" },
];
/** These pages keep the public look after login too. */
const OUTSIDE = ["/", "/about", "/contact", "/terms", "/privacy", "/login", "/signup"];

export async function logOut() {
  await call("/api/auth/logout").catch(() => {});
  window.location.assign("/");
}

export function Shell({ user, footer, children }: { user: ShellUser | null; footer: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  const work = user && !OUTSIDE.includes(path) ? user : null;
  const sheet = useRef<HTMLDialogElement>(null);
  const all = [...WORK, ...LEARN, ...MORE, ...PUBLIC];
  // The longest matching link is the open page, so /mocks/interviews does not also mark /mocks.
  const active = all.filter((l) => path === l.href || path.startsWith(`${l.href}/`)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const link = (l: Item, short = false) => (
    <Link key={l.href} href={l.href} aria-current={active === l.href ? "page" : undefined}>
      <Icon name={l.icon} /><span>{short ? l.short ?? l.label : l.label}</span>
    </Link>
  );
  useEffect(() => sheet.current?.close(), [path]);

  const admin: Item[] = user?.admin ? [{ href: "/admin", label: "Admin", icon: "admin" }] : [];
  const tabs = work ? WORK.filter((l) => l.short) : [{ href: "/", label: "Home", icon: "home" as const }, ...PUBLIC.filter((l) => ["/exams", "/interviews"].includes(l.href))];

  return (
    <div className={work ? "work" : "site"}>
      <a className="skip" href="#content">Skip to the page</a>
      {work ? (
        <aside className="side no-print">
          <Logo href="/dashboard" light />
          <nav aria-label="Workspace">
            {WORK.map((l) => link(l))}
            <p>Learn</p>
            {LEARN.map((l) => link(l))}
            <p>More</p>
            {[...MORE, ...admin].map((l) => link(l))}
          </nav>
          <div className="side-foot">
            <p className="num">{work.left === null ? "Unlimited mocks" : `${work.left} of ${work.limit} free mocks left`}</p>
            <div className="row" style={{ gap: 8 }}>
              <a href={whatsapp()} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} />WhatsApp</a>
              <a href={SITE.phoneLink}><Icon name="phone" size={17} />Call</a>
            </div>
            <button onClick={logOut}><Icon name="logout" size={18} />Log out</button>
          </div>
        </aside>
      ) : null}
      <header className="head no-print">
        <div className="wrap">
          <Logo href={work ? "/dashboard" : "/"} />
          {!work && <nav aria-label="Main">{PUBLIC.map((l) => <Link key={l.href} href={l.href} aria-current={active === l.href ? "page" : undefined}>{l.label}</Link>)}</nav>}
          <div className="row head-end">
            {work ? (
              <Link className="avatar" href="/account" aria-label="My account">{work.name[0].toUpperCase()}</Link>
            ) : user ? (
              <Link className="btn fill small" href="/dashboard">My dashboard</Link>
            ) : (
              <>
                <Link className="hide-s" href="/login">Log in</Link>
                <Link className="btn fill small" href="/signup">Sign up free</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <div className="body" id="content">
        {children}
        {footer}
      </div>
      <nav className="tabbar no-print" aria-label="App">
        {tabs.map((l) => link(l, true))}
        {!work && (user ? link({ href: "/dashboard", label: "My space", icon: "dashboard" }) : link({ href: "/login", label: "Log in", icon: "login" }))}
        <button onClick={() => sheet.current?.showModal()} aria-haspopup="dialog"><Icon name="menu" /><span>More</span></button>
      </nav>
      <dialog className="sheet-menu" ref={sheet} aria-label="More pages" onClick={(e) => { if (e.target === sheet.current || (e.target as Element).closest("a")) sheet.current?.close(); }}>
        <div>
          <div className="row between"><b>{user ? user.name : "Menu"}</b><button className="round" onClick={() => sheet.current?.close()} aria-label="Close"><Icon name="close" /></button></div>
          <nav aria-label="More pages">
            {(work
              ? [...WORK.filter((l) => !l.short), ...LEARN, ...MORE, ...admin, { href: "/", label: "Website home", icon: "home" as const }]
              : [...PUBLIC.filter((l) => !["/exams", "/interviews"].includes(l.href)), { href: "/help", label: "Help", icon: "help" as const }]
            ).map((l) => link(l))}
          </nav>
          <div className="row">
            <a className="btn wa small" href={whatsapp()} target="_blank" rel="noreferrer"><WhatsAppIcon size={19} />WhatsApp</a>
            <a className="btn small" href={SITE.phoneLink}><Icon name="phone" size={18} />Call</a>
            {user && <button className="btn small" onClick={logOut}><Icon name="logout" size={18} />Log out</button>}
          </div>
        </div>
      </dialog>
      {path !== "/chat" && <ChatWidget key={user?.email ?? "guest"} user={!!user} />}
    </div>
  );
}
