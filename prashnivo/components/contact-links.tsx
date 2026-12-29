import { SITE, whatsapp } from "@/lib/site";
import { Icon, WhatsAppIcon } from "./icon";

export function WhatsAppButton({ text, label = "WhatsApp us", small }: { text?: string; label?: string; small?: boolean }) {
  return <a className={`btn wa ${small ? "small" : ""}`} href={whatsapp(text)} target="_blank" rel="noreferrer"><WhatsAppIcon size={20} />{label}</a>;
}

export function CallButton({ small }: { small?: boolean }) {
  return <a className={`btn ${small ? "small" : ""}`} href={SITE.phoneLink}><Icon name="phone" size={19} />Call us</a>;
}

/** Shown where a student is stuck and only a person can help. */
export function NeedMore({ why }: { why: string }) {
  return <WhatsAppButton small label="Ask for more on WhatsApp" text={`Hello, I use Prashnivo and ${why}. My account email is: `} />;
}
