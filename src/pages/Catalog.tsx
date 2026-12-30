import { useEffect } from "react";
import { FilterBar } from "../components/FilterBar";
import { PropertyCard } from "../components/PropertyCard";
import { WhatsAppButton } from "../components/WhatsAppButton";
import { site } from "../config/site";
import { applyFilters, filtersToQuery, NO_FILTERS } from "../lib/filters";
import { plural } from "../lib/format";
import { usesPaths, type Route } from "../lib/router";
import { useSeo } from "../lib/seo";
import { useCatalog } from "../lib/store";
import { GENERAL_MESSAGE } from "../lib/whatsapp";
import type { Stay } from "../types/property";

const COPY = {
  all: { title: "Properties", intro: "Every home we rent, in the city and along the coast.", route: { page: "properties" } },
  daily: { title: "Daily rentals", intro: "Homes you can take for a night, a weekend or a couple of weeks.", route: { page: "daily-rentals" } },
  monthly: { title: "Monthly rentals", intro: "Homes to settle into, from one month upwards.", route: { page: "monthly-rentals" } },
} satisfies Record<string, { title: string; intro: string; route: Route }>;

export function Catalog({ stay }: { stay?: Stay }) {
  const { properties, status, filters, setFilters } = useCatalog();
  const copy = COPY[stay ?? "all"];
  useSeo(`${copy.title} | ${site.name}`, `${copy.intro} ${site.tagline}.`, copy.route);

  const effective = stay ? { ...filters, stay } : filters;
  const pool = stay ? properties.filter((p) => p.stays.includes(stay)) : properties;
  const results = applyFilters(pool, effective);
  const areas = [...new Set(pool.map((p) => p.area))].sort();

  useEffect(() => {
    if (!usesPaths) return;
    const q = filtersToQuery(stay ? { ...filters, stay: "" } : filters);
    window.history.replaceState(null, "", window.location.pathname + (q ? `?${q}` : ""));
  }, [filters, stay]);

  return (
    <section className="wrap catalog">
      <h1>{copy.title}</h1>
      <p className="lead">{copy.intro}</p>
      <FilterBar filters={effective} onChange={(f) => setFilters(stay ? { ...f, stay: "" } : f)} areas={areas} lockedStay={stay} />
      <p className="count" role="status">{status === "ready" && plural(results.length, "home")}</p>
      {status === "error" && <div className="empty"><h2>The homes did not load</h2><p>Check your connection and reload the page, or write to us on WhatsApp.</p></div>}
      {status === "ready" && results.length === 0 ? (
        <div className="empty">
          <h2>No homes match these filters</h2>
          <p>Remove a filter, or tell us what you need. We often know of homes that are not listed yet.</p>
          <div className="actions">
            <button className="btn btn-main" onClick={() => setFilters(NO_FILTERS)}>Clear all filters</button>
            <WhatsAppButton message={GENERAL_MESSAGE}>Tell us what you need</WhatsAppButton>
          </div>
        </div>
      ) : (
        <div className="grid">{results.map((p, i) => <PropertyCard key={p.id} property={p} eager={i < 3} />)}</div>
      )}
    </section>
  );
}
