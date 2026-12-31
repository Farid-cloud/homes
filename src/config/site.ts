import type { Settings } from "../types/property";

/** Business details. The contact fields are starting values: the admin panel's settings replace them. */
export const site = {
  name: "Eyvan",
  url: typeof location === "undefined" ? "" : location.origin,
  tagline: "Houses and apartments for rent in Baku and along the Absheron coast",
  /** International format, digits only. Sample number: replace before launch. */
  whatsapp: "994500000000",
  phoneDisplay: "+994 50 000 00 00",
  email: "hello@example.com",
  address: "Baku, Azerbaijan",
  hours: "Every day, 09:00 to 21:00",
  instagram: { handle: "@yourbrand", url: "https://www.instagram.com/" },
  tiktok: { handle: "@yourbrand", url: "https://www.tiktok.com/" },
};

export function applySettings(settings: Settings) {
  Object.assign(site, settings);
}
