import type { AMENITIES, AvailabilityStatus, PropertyType, Stay } from "../types/property";

export const TYPE_AZ: Record<PropertyType, string> = { apartment: "Mənzil", house: "Ev", villa: "Villa", townhouse: "Taunhaus", penthouse: "Penthaus", studio: "Studio" };
export const STAY_AZ: Record<Stay, string> = { daily: "Günlük", monthly: "Aylıq" };
export const STATUS_AZ: Record<AvailabilityStatus, string> = { available: "Boşdur", reserved: "Rezerv", rented: "Kirayədə" };

export const AMENITY_AZ: Record<(typeof AMENITIES)[number], string> = {
  "Sea view": "Dəniz mənzərəsi", "City view": "Şəhər mənzərəsi", "Private pool": "Şəxsi hovuz", Terrace: "Terras", "Roof terrace": "Dam terrası", Balcony: "Balkon",
  Garden: "Bağ", "Private courtyard": "Şəxsi həyət", "Barbecue area": "Manqal yeri", "Air conditioning": "Kondisioner", "Central heating": "Mərkəzi istilik",
  "Underfloor heating": "İsti döşəmə", Fireplace: "Kamin", "Wi-Fi": "Wi-Fi", "Smart TV": "Smart TV", Desk: "İş masası", "Coffee machine": "Qəhvə maşını",
  Dishwasher: "Qabyuyan", "Washing machine": "Paltaryuyan", "Tumble dryer": "Paltarqurudan", "Storage room": "Anbar otağı", Lift: "Lift",
  "Building security": "Mühafizə", "Gym in building": "Binada idman zalı", "Gated parking": "Qapalı parkinq", "Underground parking": "Yeraltı parkinq",
  "Children's playground": "Uşaq meydançası", "Pets on request": "Ev heyvanı razılaşma ilə", "Self check-in": "Özün giriş",
};
