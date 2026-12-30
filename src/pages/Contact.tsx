import { useState } from "react";
import { BrandIcon } from "../components/BrandIcon";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { site } from "../config/site";
import { useSeo } from "../lib/seo";
import { GENERAL_MESSAGE } from "../lib/whatsapp";

const TOPICS = [
  { label: "I'm looking for a home", message: GENERAL_MESSAGE },
  { label: "I'd like to arrange a viewing", message: "Hello, I would like to arrange a viewing. When would be a good time?" },
  { label: "I have a home to rent out", message: "Hello, I have a property I would like to rent out. Could you please tell me how it works?" },
];

export function Contact() {
  const [topic, setTopic] = useState(0);
  useSeo(`Contact | ${site.name}`, `Write to ${site.name} on WhatsApp, call or email. ${site.hours}.`, { page: "contact" });
  return (
    <section className="wrap contact">
      <div>
        <h1>Talk to us</h1>
        <p className="lead">WhatsApp is the quickest way. Pick a subject and the message is ready to send.</p>
        <fieldset className="topics">
          <legend className="sr">Subject</legend>
          {TOPICS.map((t, i) => (
            <label key={t.label} htmlFor={`topic-${i}`}>
              <input id={`topic-${i}`} type="radio" name="topic" checked={topic === i} onChange={() => setTopic(i)} />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="bubble-wrap">
          <p className="bubble-label">Your message</p>
          <p className="bubble" aria-live="polite">{TOPICS[topic].message}</p>
        </div>
        <WhatsAppButton message={TOPICS[topic].message}>Send on WhatsApp</WhatsAppButton>
      </div>
      <dl className="contact-list">
        <div><dt>WhatsApp and phone</dt><dd><a href={`tel:+${site.whatsapp}`}>{site.phoneDisplay}</a></dd></div>
        <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
        <div><dt>Office</dt><dd>{site.address}</dd></div>
        <div><dt>Hours</dt><dd>{site.hours}</dd></div>
        <div><dt>Instagram</dt><dd><a href={site.instagram.url} target="_blank" rel="noopener"><BrandIcon name="instagram" size={18} /> {site.instagram.handle}</a></dd></div>
        <div><dt>TikTok</dt><dd><a href={site.tiktok.url} target="_blank" rel="noopener"><BrandIcon name="tiktok" size={18} /> {site.tiktok.handle}</a></dd></div>
      </dl>
    </section>
  );
}
