import { Check, ChevronLeft } from "lucide-react";
import { EnquiryPanel } from "../components/EnquiryPanel";
import { Gallery } from "../components/Gallery";
import { PropertyCard } from "../components/PropertyCard";
import { PropertyMap } from "../components/PropertyMap";
import { site } from "../config/site";
import { availabilityText, bedroomsText, staysText } from "../lib/format";
import { Link, type Route } from "../lib/router";
import { useSeo } from "../lib/seo";
import { useCatalog } from "../lib/store";
import { TYPE_LABEL, type Property } from "../types/property";
import { NotFound } from "./NotFound";

export function PropertyPage({ slug }: { slug: string }) {
  const { properties, status } = useCatalog();
  const property = properties.find((p) => p.slug === slug);
  if (status === "loading") return <div className="wrap loading" />;
  if (!property) return <NotFound />;
  return <Detail property={property} all={properties} />;
}

function specs(p: Property): [string, string][] {
  const rows: [string, string | undefined][] = [
    ["Type", TYPE_LABEL[p.type].one],
    ["Bedrooms", p.bedrooms === 0 ? "Open-plan studio" : String(p.bedrooms)],
    ["Bathrooms", String(p.bathrooms)],
    ["Size", `${p.sizeM2} m²`],
    ["Sleeps", `Up to ${p.maxGuests}`],
    ["Floor", p.floor],
    ["Parking", p.parking],
    ["Furnishing", p.furnishing],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

const similarity = (a: Property, b: Property) =>
  Number(a.type === b.type) * 3 + Number(a.stays.some((s) => b.stays.includes(s))) + Number(b.availability.status === "available") - Math.abs(a.bedrooms - b.bedrooms) * 0.5;

function Detail({ property: p, all }: { property: Property; all: Property[] }) {
  const route: Route = { page: "property", slug: p.slug };
  useSeo(`${p.title}, ${p.area} | ${site.name}`, `${p.summary} ${bedroomsText(p.bedrooms)}, ${p.sizeM2} m². ${staysText(p)}.`, route);
  const similar = all.filter((o) => o.id !== p.id).sort((a, b) => similarity(p, b) - similarity(p, a)).slice(0, 3);

  return (
    <article className="property">
      <div className="wrap">
        <Link className="back" to={{ page: "properties" }}><ChevronLeft size={18} aria-hidden /> All properties</Link>
        <Gallery photos={p.photos} title={p.title} />
        <div className="property-cols">
          <div className="property-main">
            <h1>{p.title}</h1>
            <p className="property-place">{TYPE_LABEL[p.type].one} in {p.area}, {p.city}</p>
            <p className="lead">{p.summary}</p>
            {p.description.map((text) => <p key={text}>{text}</p>)}

            <h2>Specifications</h2>
            <dl className="specs">{specs(p).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

            <h2>Availability</h2>
            <dl className="specs">
              <div><dt>Status</dt><dd><span className={`status status-${p.availability.status}`}>{availabilityText(p)}</span></dd></div>
              <div><dt>Rental</dt><dd>{staysText(p)}</dd></div>
              {p.minStay.daily && <div><dt>Shortest daily stay</dt><dd>{p.minStay.daily}</dd></div>}
              {p.minStay.monthly && <div><dt>Shortest monthly stay</dt><dd>{p.minStay.monthly}</dd></div>}
            </dl>

            <h2>Facilities and amenities</h2>
            <ul className="amenities">{p.amenities.map((a) => <li key={a}><Check size={18} aria-hidden />{a}</li>)}</ul>

            <h2>Location</h2>
            <p>{p.areaNote}</p>
            <PropertyMap property={p} />
          </div>
          <EnquiryPanel property={p} />
        </div>
      </div>
      <section className="band similar">
        <div className="wrap">
          <h2>Similar homes</h2>
          <div className="grid">{similar.map((s) => <PropertyCard key={s.id} property={s} />)}</div>
        </div>
      </section>
    </article>
  );
}
