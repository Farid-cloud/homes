import { site } from "../config/site";
import type { Property, Stay } from "../types/property";
import { formatDate } from "./format";

export interface Enquiry {
  stay?: Stay;
  from?: string;
  to?: string;
  months?: number;
  guests?: number;
}

export const GENERAL_MESSAGE = "Hello, I am looking for a home to rent. Could you please help me choose?";

export function propertyMessage(property: Pick<Property, "title">, e: Enquiry = {}): string {
  const lines = [`Hello, I am interested in renting ${property.title}. Could you please provide more information?`];
  const details: string[] = [];
  if (e.stay === "daily" && e.from) details.push(e.to ? `Dates: ${formatDate(e.from)} to ${formatDate(e.to)}` : `Arriving: ${formatDate(e.from)}`);
  if (e.stay === "monthly") {
    if (e.from) details.push(`Moving in: ${formatDate(e.from)}`);
    if (e.months) details.push(`Length of stay: ${e.months} ${e.months === 1 ? "month" : "months"}`);
  }
  if (e.guests) details.push(`Guests: ${e.guests}`);
  return details.length ? `${lines[0]}\n\n${details.join("\n")}` : lines[0];
}

export const whatsappLink = (message: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
