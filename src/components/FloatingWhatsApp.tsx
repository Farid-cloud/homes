import { useRouter } from "../lib/router";
import { useCatalog } from "../lib/store";
import { GENERAL_MESSAGE, propertyMessage, whatsappLink } from "../lib/whatsapp";
import { BrandIcon } from "./BrandIcon";

/** Knows which home is on screen, so the message already names it. */
export function FloatingWhatsApp() {
  const { route } = useRouter();
  const { properties } = useCatalog();
  const property = route.page === "property" ? properties.find((p) => p.slug === route.slug) : undefined;
  return (
    <a
      className={property ? "float-wa float-wa-property" : "float-wa"}
      href={whatsappLink(property ? propertyMessage(property) : GENERAL_MESSAGE)}
      target="_blank"
      rel="noopener"
    >
      <BrandIcon name="whatsapp" size={26} />
      <span>{property ? "Ask about this home" : "Chat with us"}</span>
    </a>
  );
}
