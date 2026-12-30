import { useState } from "react";
import { AreaMap } from "../components/AreaMap";
import { PropertyCard } from "../components/PropertyCard";
import { PhotoImg } from "../components/PhotoImg";
import { SocialLinks } from "../components/SocialLinks";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { site } from "../config/site";
import { NO_FILTERS } from "../lib/filters";
import { assetUrl } from "../lib/images";
import { Link, useRouter } from "../lib/router";
import { useSeo } from "../lib/seo";
import { useCatalog } from "../lib/store";
import { GENERAL_MESSAGE } from "../lib/whatsapp";
import { PROPERTY_TYPES, TYPE_LABEL, type PropertyType, type Stay } from "../types/property";

export function Home() {
  const { properties, setFilters } = useCatalog();
  useSeo(`${site.name} rental homes`, `${site.tagline}, by the day or by the month. Ask about any home on WhatsApp.`, { page: "home" });
  const featured = properties.filter((p) => p.featured).slice(0, 6);
  const categories = PROPERTY_TYPES.map((type) => ({ type, homes: properties.filter((p) => p.type === type) })).filter((c) => c.homes.length > 0);

  return (
    <>
      <section className="hero">
        <picture>
          <source media="(max-width: 760px)" srcSet={assetUrl("hero-mobile.webp")} width={900} height={1300} />
          <img src={assetUrl("hero-desktop.webp")} width={1680} height={950} alt="Bright living room with arched windows looking over the Caspian" fetchPriority="high" />
        </picture>
        <div className="wrap hero-text">
          <h1>Houses and apartments for rent in Baku</h1>
          <Finder />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="section-head">
            <h2>Featured homes</h2>
            <Link to={{ page: "properties" }} onClick={() => setFilters(NO_FILTERS)}>See all {properties.length || ""} homes</Link>
          </div>
          <div className="grid">{featured.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
        </div>
      </section>

      <section className="band arcade-band">
        <div className="wrap">
          <h2>What kind of home?</h2>
          <ul className="arcade">
            {categories.map(({ type, homes }) => (
              <li key={type}>
                <Link to={{ page: "properties" }} onClick={() => setFilters({ ...NO_FILTERS, type })}>
                  <span className="arch"><PhotoImg photo={{ ...homes[0].photos[0], alt: "" }} sizes="(max-width: 700px) 45vw, 200px" /></span>
                  <strong>{TYPE_LABEL[type].many}</strong>
                  <span>{homes.length} {homes.length === 1 ? "home" : "homes"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band garnet">
        <div className="wrap service">
          <div>
            <h2>One message is all it takes</h2>
            <p>{site.name} rents out furnished homes for a weekend, a season or a few years. There are no forms to fill in and no accounts to create. You write to us, a person answers, and we arrange the rest.</p>
            <WhatsAppButton message={GENERAL_MESSAGE}>Message us on WhatsApp</WhatsAppButton>
          </div>
          <ol>
            <li><h3>Choose a home</h3><p>Look through the photos, rooms and location.</p></li>
            <li><h3>Send the message</h3><p>We write it for you, with the home and your dates already in it.</p></li>
            <li><h3>See it</h3><p>Visit in person, or ask us for a video tour if you are abroad.</p></li>
            <li><h3>Get the keys</h3><p>We agree the terms in the chat and meet you at the door.</p></li>
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap where">
          <div>
            <h2>From the Old City to the northern shore</h2>
            <p>City apartments are close to the metro and the boulevard. Houses and villas are out along the coast, 30 to 40 minutes from the centre.</p>
            <Link className="btn btn-line" to={{ page: "properties" }} onClick={() => setFilters(NO_FILTERS)}>Browse Properties</Link>
          </div>
          <AreaMap properties={properties} />
        </div>
      </section>

      <section className="band follow">
        <div className="wrap follow-row">
          <h2>New homes appear first on Instagram and TikTok</h2>
          <SocialLinks labels />
        </div>
      </section>
    </>
  );
}

/** The search, written as a sentence. */
function Finder() {
  const { properties, setFilters } = useCatalog();
  const { navigate } = useRouter();
  const [type, setType] = useState<PropertyType | "">("");
  const [area, setArea] = useState("");
  const [stay, setStay] = useState<Stay | "">("");
  const areas = [...new Set(properties.map((p) => p.area))].sort();

  return (
    <form className="finder" onSubmit={(e) => { e.preventDefault(); setFilters({ ...NO_FILTERS, type, area, stay }); navigate({ page: "properties" }); }}>
      <p>
        I'm looking for{" "}
        <select id="find-type" aria-label="Property type" value={type} onChange={(e) => setType(e.target.value as PropertyType | "")}>
          <option value="">any home</option>
          {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t === "apartment" ? "an apartment" : `a ${t}`}</option>)}
        </select>{" "}
        in{" "}
        <select id="find-area" aria-label="Location" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">any area</option>
          {areas.map((a) => <option key={a}>{a}</option>)}
        </select>{" "}
        to rent{" "}
        <select id="find-stay" aria-label="Rental period" value={stay} onChange={(e) => setStay(e.target.value as Stay | "")}>
          <option value="">by day or month</option>
          <option value="daily">by the day</option>
          <option value="monthly">by the month</option>
        </select>
      </p>
      <button className="btn btn-main" id="browse">Browse Properties</button>
    </form>
  );
}
