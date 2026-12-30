import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { propertyRepository } from "../data/propertyRepository";
import type { Property } from "../types/property";
import { filtersFromQuery, type Filters } from "./filters";

interface CatalogValue {
  properties: Property[];
  status: "loading" | "ready" | "error";
  filters: Filters;
  setFilters: (next: Filters) => void;
}
const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [status, setStatus] = useState<CatalogValue["status"]>("loading");
  const [filters, setFilters] = useState<Filters>(() => filtersFromQuery(window.location.search));

  useEffect(() => {
    let live = true;
    propertyRepository.list().then(
      (list) => { if (live) { setProperties(list); setStatus("ready"); } },
      () => { if (live) setStatus("error"); },
    );
    return () => { live = false; };
  }, []);

  const value = useMemo(() => ({ properties, status, filters, setFilters }), [properties, status, filters]);
  return <CatalogContext value={value}>{children}</CatalogContext>;
}

export function useCatalog() {
  const value = useContext(CatalogContext);
  if (!value) throw new Error("useCatalog must be used inside CatalogProvider");
  return value;
}
