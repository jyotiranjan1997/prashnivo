import Link from "next/link";
import { SITE, whatsapp } from "@/lib/site";
import { Logo } from "./art";
import { Icon, WhatsAppIcon } from "./icon";

const GROUPS: [string, [string, string][]][] = [
  ["Practise", [["/exams", "Government exams"], ["/it-developer", "IT developer"], ["/interviews/hr", "HR interview"], ["/interviews", "All interviews"], ["/create", "Make my own mock"]]],
  ["Prashnivo", [["/about", "About us"], ["/how-it-works", "How it works"], ["/help", "Help"], ["/contact", "Contact us"]]],
  ["Legal", [["/terms", "Terms and conditions"], ["/privacy", "Privacy policy"]]],
];

export function Footer() {
  return (
    <footer className="foot no-print">
      <div className="wrap">
        <div className="foot-grid">
          <div className="stack">
            <Logo light />
            <p>Mock exams and AI interviews for government and IT jobs. Practise with real timing, see your score, and learn from every answer.</p>
          </div>
          {GROUPS.map(([name, links]) => (
            <nav key={name} aria-label={name}>
              <h2>{name}</h2>
              {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
            </nav>
          ))}
          <address>
            <h2>Talk to us</h2>
            <a href={whatsapp()} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} />WhatsApp</a>
            <a href={SITE.phoneLink}><Icon name="phone" size={18} />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}><Icon name="mail" size={18} />{SITE.email}</a>
          </address>
        </div>
        <div className="foot-end">
          <p>Built and developed by <b>{SITE.developer}</b></p>
          <p>A practice website, not linked to any exam board. Check patterns and dates in the official notification.</p>
        </div>
      </div>
    </footer>
  );
}
