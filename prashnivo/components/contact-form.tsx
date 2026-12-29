"use client";
import { useState } from "react";
import { SITE, whatsapp } from "@/lib/site";
import { Icon, WhatsAppIcon } from "./icon";

const TOPICS = ["More mocks or AI questions", "Forgot my password", "A question or answer looks wrong", "Something does not work", "Other"];

/** Writes the message in the visitor's own WhatsApp or email app, so the reply comes back to them there. */
export function ContactForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [text, setText] = useState("");
  const full = `Hello, this is ${name.trim()}.\nTopic: ${topic}\n\n${text.trim()}`;
  return (
    <form className="stack" onSubmit={(e) => {
      e.preventDefault();
      const by = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
      if (by === "email") window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Prashnivo: ${topic}`)}&body=${encodeURIComponent(full)}`;
      else window.open(whatsapp(full), "_blank", "noopener");
    }}>
      <h2 className="h-small">Write your message</h2>
      <label className="field">Your name<input className="in" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={60} /></label>
      <label className="field">Topic<select className="in" value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label className="field">Message<span>For an account problem, add the email you signed up with. Never send your password.</span><textarea className="in" value={text} onChange={(e) => setText(e.target.value)} required maxLength={1500} /></label>
      <div className="row">
        <button className="btn wa" value="whatsapp"><WhatsAppIcon size={20} />Send on WhatsApp</button>
        <button className="btn" value="email"><Icon name="mail" size={20} />Send by email</button>
      </div>
    </form>
  );
}
