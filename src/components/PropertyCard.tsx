import { Bath, BedDouble, Maximize2 } from "lucide-react";
import { availabilityText, bedroomsText, plural, staysText } from "../lib/format";
import { Link, type Route } from "../lib/router";
import { propertyMessage, whatsappLink } from "../lib/whatsapp";
import { TYPE_LABEL, type Property } from "../types/property";
import { BrandIcon } from "./BrandIcon";
import { PhotoStrip } from "./PhotoStrip";

interface Props { property: Property; sizes?: string; eager?: boolean }

export function PropertyCard({ property: p, sizes = "(max-width: 700px) 92vw, (max-width: 1080px) 46vw, 390px", eager }: Props) {
  const to: Route = { page: "property", slug: p.slug };
  return (
    <article className="card">
      <PhotoStrip
        photos={p.photos}
        sizes={sizes}
        eager={eager}
        wrap={(img, i) => <Link to={to} tabIndex={-1} aria-hidden={i > 0 || undefined}>{img}</Link>}
      />
      <div className="card-head">
        <h3><Link to={to}>{p.title}</Link></h3>
        <a className="card-wa" href={whatsappLink(propertyMessage(p))} target="_blank" rel="noopener" aria-label={`Ask about ${p.title} on WhatsApp`}>
          <BrandIcon name="whatsapp" size={22} />
        </a>
      </div>
      <p className="card-place">{TYPE_LABEL[p.type].one} in {p.area}, {p.city}</p>
      <ul className="facts">
        <li><BedDouble size={18} aria-hidden />{bedroomsText(p.bedrooms)}</li>
        <li><Bath size={18} aria-hidden />{plural(p.bathrooms, "bathroom")}</li>
        <li><Maximize2 size={16} aria-hidden />{p.sizeM2} m²</li>
      </ul>
      <p className="card-foot">
        <span className={`status status-${p.availability.status}`}>{availabilityText(p)}</span>
        <span>{staysText(p)}</span>
      </p>
    </article>
  );
}
