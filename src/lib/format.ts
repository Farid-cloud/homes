import type { Property } from "../types/property";

/** "2027-02-01" -> "1 February 2027", read as a local date */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(y, m - 1, d));
}

export function todayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const bedroomsText = (n: number) => (n === 0 ? "Studio" : plural(n, "bedroom"));
export const staysText = (p: Property) => (p.stays.length === 2 ? "Daily or monthly" : p.stays[0] === "daily" ? "Daily rental" : "Monthly rental");

export function availabilityText({ availability: a }: Property): string {
  if (a.status === "available") return "Available now";
  const word = a.status === "reserved" ? "Reserved" : "Rented";
  return a.from ? `${word}, free from ${formatDate(a.from)}` : word;
}
