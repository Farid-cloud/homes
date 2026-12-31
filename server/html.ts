import { readFileSync } from "node:fs";
import type { Property, Settings } from "../src/types/property.ts";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

const PAGES: Record<string, [string, string]> = {
  "/": ["Eyvan rental homes", "Houses, apartments and villas for rent in Baku and along the Absheron coast, by the day or by the month."],
  "/properties": ["Properties | Eyvan", "Every home we rent, in the city and along the coast."],
  "/daily-rentals": ["Daily rentals | Eyvan", "Homes you can take for a night, a weekend or a couple of weeks."],
  "/monthly-rentals": ["Monthly rentals | Eyvan", "Homes to settle into, from one month upwards."],
  "/about": ["About us | Eyvan", "Who we are and what you can expect when you rent from us."],
  "/contact": ["Contact | Eyvan", "Write to us on WhatsApp, call or email."],
};

let template: string | undefined;

/** Every page arrives with its own title, preview image, structured data and the listings already inside. */
export function page(path: string, site: string, list: Property[], settings: Settings): { html: string; status: 200 | 404 } {
  template ??= readFileSync("dist/index.html", "utf8").replace(/<meta name="claude:search"[^>]*>\s*/, "").replaceAll('"./', '"/');
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (clean === "/admin") {
    return { status: 200, html: template.replace("</head>", '  <meta name="robots" content="noindex" />\n  </head>') };
  }
  const home = clean.startsWith("/properties/") ? list.find((p) => `/properties/${p.slug}` === clean) : undefined;
  const known = home ? [`${home.title}, ${home.area} | Eyvan`, home.summary] : PAGES[clean];
  const [title, description] = known ?? ["Page not found | Eyvan", ""];
  const url = site + (clean === "/" ? "/" : clean);
  const photo = (id: string) => `${site}/photos/${id}-1080.webp`;
  const head = [
    known ? `<link rel="canonical" href="${esc(url)}" />` : '<meta name="robots" content="noindex" />',
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(home?.photos[0] ? photo(home.photos[0].id) : `${site}/photos/hero-desktop.webp`)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/json" id="boot">${json({ properties: list, settings })}</script>`,
  ];
  if (home) {
    head.push(`<script type="application/ld+json">${json({
      "@context": "https://schema.org", "@type": "Accommodation", name: home.title, description: home.summary, url, image: home.photos.map((p) => photo(p.id)),
      address: { "@type": "PostalAddress", addressLocality: home.city, addressRegion: home.area, addressCountry: "AZ" },
      geo: { "@type": "GeoCoordinates", latitude: home.coordinates.lat, longitude: home.coordinates.lng },
      numberOfBedrooms: home.bedrooms, numberOfBathroomsTotal: home.bathrooms, floorSize: { "@type": "QuantitativeValue", value: home.sizeM2, unitCode: "MTK" },
      amenityFeature: home.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    })}</script>`);
  }
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + esc(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(title))
    .replace("</head>", () => `  ${head.join("\n    ")}\n  </head>`);
  return { html, status: known ? 200 : 404 };
}

export const sitemap = (site: string, list: Property[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...Object.keys(PAGES), ...list.map((p) => `/properties/${p.slug}`)].map((p) => `  <url><loc>${esc(site + p)}</loc></url>`).join("\n")}\n</urlset>\n`;
