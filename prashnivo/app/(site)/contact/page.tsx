import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { Icon, WhatsAppIcon } from "@/components/icon";
import { PageHead } from "@/components/sections";
import { SITE, whatsapp } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default function Contact() {
  return (
    <main>
      <PageHead title="Contact us"><p>Ask about your account, more mocks, a wrong answer or anything else.</p></PageHead>
      <section className="wrap part duo" style={{ alignItems: "start" }}>
        <div className="ways">
          <a href={whatsapp()} target="_blank" rel="noreferrer"><WhatsAppIcon size={28} /><span><b>WhatsApp</b>{SITE.phone}</span><Icon name="next" /></a>
          <a href={SITE.phoneLink}><Icon name="phone" size={28} /><span><b>Call</b>{SITE.phone}</span><Icon name="next" /></a>
          <a href={`mailto:${SITE.email}`}><Icon name="mail" size={28} /><span><b>Email</b>{SITE.email}</span><Icon name="next" /></a>
          <p className="soft">{SITE.name} is built and developed by {SITE.developer}.</p>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
