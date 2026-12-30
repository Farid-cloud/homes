// After the build, writes one HTML file per page with its own title, description and
// structured data, plus sitemap.xml and robots.txt, so search engines and link previews work.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadEnv } from "vite";

const url = loadEnv("production", process.cwd()).VITE_SITE_URL.replace(/\/$/, "");
const properties = JSON.parse(readFileSync("src/data/properties.json", "utf8"));
const template = readFileSync("dist/index.html", "utf8").replace(/<meta name="claude:search"[^>]*>\s*/, "").replaceAll('"./', '"/');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const pages = [
  { path: "/", title: "Eyvan rental homes", description: "Houses, apartments and villas for rent in Baku and along the Absheron coast, by the day or by the month." },
  { path: "/properties", title: "Properties | Eyvan", description: "Every home we rent, in the city and along the coast." },
  { path: "/daily-rentals", title: "Daily rentals | Eyvan", description: "Homes you can take for a night, a weekend or a couple of weeks." },
  { path: "/monthly-rentals", title: "Monthly rentals | Eyvan", description: "Homes to settle into, from one month upwards." },
  { path: "/about", title: "About us | Eyvan", description: "Who we are and what you can expect when you rent from us." },
  { path: "/contact", title: "Contact | Eyvan", description: "Write to us on WhatsApp, call or email." },
  ...properties.map((p) => ({
    path: `/properties/${p.slug}`,
    title: `${p.title}, ${p.area} | Eyvan`,
    description: p.summary,
    image: `${url}/photos/${p.photos[0].id}-1080.webp`,
    data: {
      "@context": "https://schema.org", "@type": "Accommodation",
      name: p.title, description: p.summary, url: `${url}/properties/${p.slug}`,
      image: p.photos.map((f) => `${url}/photos/${f.id}-1080.webp`),
      address: { "@type": "PostalAddress", addressLocality: p.city, addressRegion: p.area, addressCountry: "AZ" },
      geo: { "@type": "GeoCoordinates", latitude: p.coordinates.lat, longitude: p.coordinates.lng },
      numberOfBedrooms: p.bedrooms, numberOfBathroomsTotal: p.bathrooms,
      floorSize: { "@type": "QuantitativeValue", value: p.sizeM2, unitCode: "MTK" },
      amenityFeature: p.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    },
  })),
];

for (const page of pages) {
  const lines = [
    `<link rel="canonical" href="${url}${page.path}" />`,
    `<meta property="og:url" content="${url}${page.path}" />`,
    `<meta property="og:image" content="${page.image ?? `${url}/photos/hero-desktop.webp`}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (page.data) lines.push(`<script type="application/ld+json">${JSON.stringify(page.data).replace(/</g, "\\u003c")}</script>`);
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${esc(page.title)}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + esc(page.description))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(page.title))
    .replace("</head>", () => `  ${lines.join("\n    ")}\n  </head>`);
  mkdirSync(`dist${page.path}`, { recursive: true });
  writeFileSync(`dist${page.path === "/" ? "" : page.path}/index.html`, html);
}
writeFileSync("dist/404.html", template);
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${url}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`);
// Test addresses stay out of search engines; a real domain is open to them
const isTest = /example\.com|sslip\.io/.test(url);
writeFileSync("dist/robots.txt", isTest ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\nSitemap: ${url}/sitemap.xml\n`);
console.log(`Prerendered ${pages.length} pages`);
