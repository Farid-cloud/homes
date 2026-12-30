import type { Property, PropertyType, Stay } from "../types/property";

export type SortKey = "recommended" | "soonest" | "bedrooms" | "size" | "newest";
export interface Filters {
  area: string;
  type: PropertyType | "";
  stay: Stay | "";
  /** Minimum number of bedrooms; 0 means any */
  bedrooms: number;
  availableOnly: boolean;
  sort: SortKey;
}

export const NO_FILTERS: Filters = { area: "", type: "", stay: "", bedrooms: 0, availableOnly: false, sort: "recommended" };

export const SORT_LABEL: Record<SortKey, string> = {
  recommended: "Recommended",
  soonest: "Available soonest",
  bedrooms: "Most bedrooms",
  size: "Largest",
  newest: "Newest",
};

const readyDate = (p: Property) => (p.availability.status === "available" ? "" : (p.availability.from ?? "9999"));
const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const sorters: Record<SortKey, (a: Property, b: Property) => number> = {
  recommended: (a, b) => byText(readyDate(a), readyDate(b)) || Number(b.featured) - Number(a.featured),
  soonest: (a, b) => byText(readyDate(a), readyDate(b)),
  bedrooms: (a, b) => b.bedrooms - a.bedrooms,
  size: (a, b) => b.sizeM2 - a.sizeM2,
  newest: (a, b) => byText(b.listedOn, a.listedOn),
};

export function applyFilters(all: Property[], f: Filters): Property[] {
  return all
    .filter(
      (p) =>
        (!f.area || p.area === f.area) &&
        (!f.type || p.type === f.type) &&
        (!f.stay || p.stays.includes(f.stay)) &&
        p.bedrooms >= f.bedrooms &&
        (!f.availableOnly || p.availability.status === "available"),
    )
    .sort(sorters[f.sort]);
}

/** Filters live in the address, so a filtered catalog can be shared as a link. */
export function filtersToQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.area) q.set("area", f.area);
  if (f.type) q.set("type", f.type);
  if (f.stay) q.set("stay", f.stay);
  if (f.bedrooms) q.set("bedrooms", String(f.bedrooms));
  if (f.availableOnly) q.set("available", "1");
  if (f.sort !== "recommended") q.set("sort", f.sort);
  return q.toString();
}

export function filtersFromQuery(search: string): Filters {
  const q = new URLSearchParams(search);
  const sort = q.get("sort") as SortKey | null;
  return {
    area: q.get("area") ?? "",
    type: (q.get("type") as PropertyType | null) ?? "",
    stay: (q.get("stay") as Stay | null) ?? "",
    bedrooms: Number(q.get("bedrooms")) || 0,
    availableOnly: q.get("available") === "1",
    sort: sort && sort in SORT_LABEL ? sort : "recommended",
  };
}
