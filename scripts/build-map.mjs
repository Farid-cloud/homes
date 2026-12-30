// Extracts the real Absheron coastline from Natural Earth (via world-atlas) into a small SVG path.
// Run once: npm run map
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-10m.json", "utf8"));
const az = feature(topo, topo.objects.countries).features.find((f) => f.id === "031");
const box = { west: 49.42, east: 50.5, south: 40.12, north: 40.7 };
const width = 1000;
const k = Math.cos((40.41 * Math.PI) / 180);
const scale = width / ((box.east - box.west) * k);
const height = Math.round((box.north - box.south) * scale);
const xy = ([lng, lat]) => [((lng - box.west) * k * scale).toFixed(1), ((box.north - lat) * scale).toFixed(1)];
const near = ([x, y]) => x > 48.6 && x < 51.2 && y > 39.5 && y < 41.3;
const polys = az.geometry.type === "Polygon" ? [az.geometry.coordinates] : az.geometry.coordinates;
const path = polys.map((p) => p[0]).filter((r) => r.some(near)).map((ring) => "M" + ring.map((c) => xy(c).join(" ")).join("L") + "Z").join("");
writeFileSync("src/data/coastline.json", JSON.stringify({ ...box, width, height, path }));
console.log(height, path.length, polys.map((p) => p[0].filter(near).length).filter(Boolean));
