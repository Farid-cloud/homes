/** Everything about the business lives here. Change it once and the whole site follows. */
export const site = {
  name: "Eyvan",
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? "",
  tagline: "Houses and apartments for rent in Baku and along the Absheron coast",
  /** International format, digits only. Sample number: replace before launch. */
  whatsapp: "994500000000",
  phoneDisplay: "+994 50 000 00 00",
  email: "hello@example.com",
  address: "Baku, Azerbaijan",
  hours: "Every day, 09:00 to 21:00",
  instagram: { handle: "@yourbrand", url: "https://www.instagram.com/" },
  tiktok: { handle: "@yourbrand", url: "https://www.tiktok.com/" },
} as const;
