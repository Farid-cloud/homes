import { AMENITIES, PROPERTY_TYPES, type AdminProperty, type Photo, type Settings, type Stay } from "../types/property.ts";

export type Errors = Record<string, string>;
type Result<T> = { ok: true; value: T } | { ok: false; errors: Errors };

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const whole = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : null);
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
/** Ours only: a stored file name, or (demo mode) an image held in the browser */
const isPhotoId = (v: unknown, demo: boolean): v is string => typeof v === "string" && (/^[a-z0-9-]{3,60}$/.test(v) || (demo && v.startsWith("data:image/")));

export function slugify(title: string): string {
  const map: Record<string, string> = { ə: "e", ı: "i", ö: "o", ü: "u", ğ: "g", ş: "s", ç: "c" };
  return title.toLowerCase().replace(/i̇/g, "i").replace(/[əıöüğşç]/g, (c) => map[c]).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}

/** Runs in the browser for quick feedback and again on the server, which is the check that counts. */
export function checkProperty(input: Record<string, unknown>, demo = false): Result<Omit<AdminProperty, "id" | "slug" | "listedOn">> {
  const errors: Errors = {};
  const need = (key: string, value: string) => { if (!value) errors[key] = "Bu sahəni doldurun"; return value; };

  const title = need("title", text(input.title, 80));
  if (title && !slugify(title)) errors.title = "Adda ən azı bir hərf və ya rəqəm olsun";
  const area = need("area", text(input.area, 60));
  const summary = need("summary", text(input.summary, 200));
  const type = PROPERTY_TYPES.find((t) => t === input.type);
  if (!type) errors.type = "Tip seçin";
  const stays = (["daily", "monthly"] as Stay[]).filter((s) => Array.isArray(input.stays) && input.stays.includes(s));
  if (!stays.length) errors.stays = "Ən azı birini seçin";

  const number = (key: string, min: number, max: number) => {
    const v = whole(input[key], min, max);
    if (v === null) errors[key] = `${min} ilə ${max} arasında tam rəqəm yazın`;
    return v ?? min;
  };
  const bedrooms = number("bedrooms", 0, 20);
  const bathrooms = number("bathrooms", 1, 20);
  const sizeM2 = number("sizeM2", 5, 5000);
  const maxGuests = number("maxGuests", 1, 50);

  const point = input.coordinates as { lat?: unknown; lng?: unknown } | undefined;
  const lat = Number(point?.lat), lng = Number(point?.lng);
  if (!(lat >= 38 && lat <= 42.2 && lng >= 44.5 && lng <= 51.5)) errors.coordinates = "Azərbaycan daxilində bir nöqtə göstərin";

  const a = input.availability as { status?: unknown; from?: unknown } | undefined;
  const status = (["available", "reserved", "rented"] as const).find((s) => s === a?.status) ?? "available";
  const from = status !== "available" && isDate(a?.from) ? a.from : undefined;

  const photos = (Array.isArray(input.photos) ? input.photos : [])
    .filter((p): p is Photo => isPhotoId((p as Photo)?.id, demo)).slice(0, 30)
    .map((p) => ({ id: p.id, alt: text(p.alt, 160) || title }));
  const published = input.published === true;
  if (published && !photos.length) errors.photos = "Saytda göstərmək üçün ən azı bir şəkil əlavə edin";

  const min = (input.minStay ?? {}) as Record<string, unknown>;
  const minStay = Object.fromEntries(stays.map((s) => [s, text(min[s], 30)]).filter(([, v]) => v));
  const floor = text(input.floor, 40);
  if (Object.keys(errors).length || !type) return { ok: false, errors };

  return {
    ok: true,
    value: {
      title, type, stays, area, city: text(input.city, 60) || "Baku", coordinates: { lat, lng }, bedrooms, bathrooms, sizeM2, maxGuests,
      ...(floor && { floor }), parking: text(input.parking, 80), furnishing: text(input.furnishing, 60), minStay,
      availability: { status, ...(from && { from }) }, featured: input.featured === true, summary,
      description: (Array.isArray(input.description) ? input.description : []).map((d) => text(d, 1500)).filter(Boolean).slice(0, 10),
      areaNote: text(input.areaNote, 600), amenities: AMENITIES.filter((x) => Array.isArray(input.amenities) && input.amenities.includes(x)), photos, published,
    },
  };
}

export function checkSettings(input: Record<string, unknown>): Result<Settings> {
  const errors: Errors = {};
  const whatsapp = text(input.whatsapp, 30).replace(/\D/g, "");
  if (whatsapp.length < 10 || whatsapp.length > 15 || whatsapp.startsWith("0")) errors.whatsapp = "Nömrəni ölkə kodu ilə yazın, məsələn 994501234567";
  const email = text(input.email, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "E-poçt ünvanını yoxlayın";
  const social = (key: "instagram" | "tiktok", host: string) => {
    const handle = text((input[key] as { handle?: unknown })?.handle, 40).replace(/^@/, "");
    if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) errors[key] = "Yalnız hesab adını yazın, məsələn @eyvan.az";
    return { handle: `@${handle}`, url: host + handle };
  };
  const instagram = social("instagram", "https://www.instagram.com/");
  const tiktok = social("tiktok", "https://www.tiktok.com/@");
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { whatsapp, phoneDisplay: text(input.phoneDisplay, 30) || `+${whatsapp}`, email, address: text(input.address, 120), hours: text(input.hours, 80), instagram, tiktok } };
}

export function checkPassword(password: unknown): string | null {
  if (typeof password !== "string" || password.length < 12) return "Parol ən azı 12 simvol olsun";
  return password.length > 200 ? "Parol çox uzundur" : null;
}
