export const PROPERTY_TYPES = ["apartment", "house", "villa", "townhouse", "penthouse", "studio"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export type Stay = "daily" | "monthly";
export type AvailabilityStatus = "available" | "reserved" | "rented";

export const AMENITIES = [
  "Sea view", "City view", "Private pool", "Terrace", "Roof terrace", "Balcony", "Garden", "Private courtyard", "Barbecue area",
  "Air conditioning", "Central heating", "Underfloor heating", "Fireplace", "Wi-Fi", "Smart TV", "Desk", "Coffee machine",
  "Dishwasher", "Washing machine", "Tumble dryer", "Storage room", "Lift", "Building security", "Gym in building",
  "Gated parking", "Underground parking", "Children's playground", "Pets on request", "Self check-in",
] as const;

export interface Photo {
  /** File name without size or extension, e.g. "arches-living" */
  id: string;
  alt: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  type: PropertyType;
  stays: Stay[];
  area: string;
  city: string;
  /** Approximate point. The exact address is shared in the chat. */
  coordinates: { lat: number; lng: number };
  bedrooms: number;
  bathrooms: number;
  sizeM2: number;
  maxGuests: number;
  floor?: string;
  parking: string;
  furnishing: string;
  minStay: Partial<Record<Stay, string>>;
  availability: { status: AvailabilityStatus; /** ISO date */ from?: string };
  featured: boolean;
  summary: string;
  description: string[];
  areaNote: string;
  amenities: string[];
  photos: Photo[];
  /** ISO date the listing was added, used for "Newest" */
  listedOn: string;
}

/** What the admin panel works with: a listing plus whether visitors can see it */
export interface AdminProperty extends Property {
  published: boolean;
}

export interface Settings {
  whatsapp: string;
  phoneDisplay: string;
  email: string;
  address: string;
  hours: string;
  instagram: { handle: string; url: string };
  tiktok: { handle: string; url: string };
}

export const TYPE_LABEL: Record<PropertyType, { one: string; many: string }> = {
  apartment: { one: "Apartment", many: "Apartments" },
  house: { one: "House", many: "Houses" },
  villa: { one: "Villa", many: "Villas" },
  townhouse: { one: "Townhouse", many: "Townhouses" },
  penthouse: { one: "Penthouse", many: "Penthouses" },
  studio: { one: "Studio", many: "Studios" },
};
