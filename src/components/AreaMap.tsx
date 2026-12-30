import coast from "../data/coastline.json";
import { Link } from "../lib/router";
import type { Property } from "../types/property";

const k = Math.cos((40.41 * Math.PI) / 180);
const scale = coast.width / ((coast.east - coast.west) * k);
const project = (lat: number, lng: number) => ({
  left: `${(((lng - coast.west) * k * scale) / coast.width) * 100}%`,
  top: `${(((coast.north - lat) * scale) / coast.height) * 100}%`,
});

const PLACES = [
  { name: "Sumgait", lat: 40.59, lng: 49.67 },
  { name: "Heydar Aliyev Airport", lat: 40.4675, lng: 50.0467 },
];

interface Props { properties: Property[]; focus?: Property }

/** The real Absheron coastline (Natural Earth data) with a marker for every home. */
export function AreaMap({ properties, focus }: Props) {
  return (
    <div className="map" role="group" aria-label={focus ? `${focus.title} is in ${focus.area}` : "Homes on the Absheron peninsula"}>
      <svg viewBox={`0 0 ${coast.width} ${coast.height}`} aria-hidden="true"><path d={coast.path} /></svg>
      <span className="map-sea" aria-hidden="true">Caspian Sea</span>
      {!focus && <span className="map-place map-baku" style={project(40.36, 49.80)}>Baku</span>}
      {PLACES.map((p) => <span key={p.name} className="map-place map-minor" style={project(p.lat, p.lng)}>{p.name}</span>)}
      {properties.map((p) => {
        const isFocus = p.id === focus?.id;
        return (
          <Link key={p.id} to={{ page: "property", slug: p.slug }} className={isFocus ? "pin pin-focus" : "pin"} style={project(p.coordinates.lat, p.coordinates.lng)} aria-label={`${p.title}, ${p.area}`}>
            <span className={isFocus ? "pin-label" : "pin-label pin-hover"}>{isFocus ? p.area : p.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
