import { PhotoImg } from "../components/PhotoImg";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { site } from "../config/site";
import { Link } from "../lib/router";
import { useSeo } from "../lib/seo";
import { GENERAL_MESSAGE } from "../lib/whatsapp";

const PROMISES = [
  { title: "Clear listings", text: "Rooms, size, facilities and the shortest stay are on every page, so you can rule a home in or out quickly." },
  { title: "Status you can rely on", text: "Every home shows whether it is available, and the date it becomes free if it is not." },
  { title: "Terms before you travel", text: "We confirm the rate, the deposit and the house rules in writing before you commit to anything." },
  { title: "Someone to call", text: "The person who gives you the keys is the person who answers if the heating stops." },
];

export function About() {
  useSeo(`About us | ${site.name}`, `${site.name} rents out houses, apartments and villas in Baku and on the Absheron coast, for days or for years.`, { page: "about" });
  return (
    <>
      <section className="wrap about">
        <div>
          <h1>A rental company that answers the phone</h1>
          <p className="lead">An eyvan is the arched porch at the front of an old house, where guests are met. We took the name because that is the part of renting we care about most.</p>
          <p>We look after a small number of homes in Baku and along the Absheron coast: apartments for people moving to the city, villas for families in summer, and a few unusual places for a weekend.</p>
          <p>We keep the list short on purpose, so we know each home well enough to tell you which one suits you, and which one does not.</p>
          <div className="actions">
            <Link className="btn btn-main" to={{ page: "properties" }}>Browse Properties</Link>
            <WhatsAppButton message={GENERAL_MESSAGE}>Ask us anything</WhatsAppButton>
          </div>
        </div>
        <span className="arch"><PhotoImg eager photo={{ id: "courtyard-ext", alt: "Limestone courtyard with a timber balcony" }} sizes="(max-width: 800px) 92vw, 480px" /></span>
      </section>
      <section className="band stone">
        <div className="wrap">
          <h2>What you can expect from us</h2>
          <ul className="promises">{PROMISES.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
        </div>
      </section>
    </>
  );
}
