import { MapPin } from "lucide-react";
import type { Property } from "../types/property";
import { AreaMap } from "./AreaMap";

const liveMap = import.meta.env.VITE_MAP === "osm";

export function PropertyMap({ property: p }: { property: Property }) {
  const { lat, lng } = p.coordinates;
  const d = 0.012;
  const osm = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d * 1.6},${lat - d},${lng + d * 1.6},${lat + d}&layer=mapnik&marker=${lat},${lng}`;
  return (
    <>
      {liveMap ? <iframe className="map" title={`Map of ${p.area}`} src={osm} loading="lazy" /> : <AreaMap properties={[p]} focus={p} />}
      <p className="map-foot">
        <span>Approximate location. We share the exact address in the chat.</span>
        <a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noopener"><MapPin size={18} aria-hidden /> Open in Google Maps</a>
      </p>
    </>
  );
}
