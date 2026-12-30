export const PROPERTY_TYPES = ["apartment", "house", "villa", "townhouse", "penthouse", "studio"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export type Stay = "daily" | "monthly";
export type AvailabilityStatus = "available" | "reserved" | "rented";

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

export const TYPE_LABEL: Record<PropertyType, { one: string; many: string }> = {
  apartment: { one: "Apartment", many: "Apartments" },
  house: { one: "House", many: "Houses" },
  villa: { one: "Villa", many: "Villas" },
  townhouse: { one: "Townhouse", many: "Townhouses" },
  penthouse: { one: "Penthouse", many: "Penthouses" },
  studio: { one: "Studio", many: "Studios" },
};
