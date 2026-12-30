import type { ReactNode } from "react";
import { whatsappLink } from "../lib/whatsapp";
import { BrandIcon } from "./BrandIcon";

/** The only green thing on the site, so it is always easy to find. */
export function WhatsAppButton({ message, children, className = "" }: { message: string; children: ReactNode; className?: string }) {
  return (
    <a className={`btn btn-wa ${className}`} href={whatsappLink(message)} target="_blank" rel="noopener">
      <BrandIcon name="whatsapp" />
      {children}
    </a>
  );
}
