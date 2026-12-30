import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { NO_FILTERS, SORT_LABEL, type Filters, type SortKey } from "../lib/filters";
import { PROPERTY_TYPES, TYPE_LABEL, type PropertyType, type Stay } from "../types/property";

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  areas: string[];
  /** On the Daily and Monthly pages the stay is fixed by the page itself */
  lockedStay?: Stay;
}

export function FilterBar({ filters: f, onChange, areas, lockedStay }: Props) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });

  const active: { label: string; clear: Partial<Filters> }[] = [];
  if (f.area) active.push({ label: f.area, clear: { area: "" } });
  if (f.type) active.push({ label: TYPE_LABEL[f.type].many, clear: { type: "" } });
  if (f.stay && !lockedStay) active.push({ label: f.stay === "daily" ? "Daily" : "Monthly", clear: { stay: "" } });
  if (f.bedrooms) active.push({ label: `${f.bedrooms}+ bedrooms`, clear: { bedrooms: 0 } });
  if (f.availableOnly) active.push({ label: "Available now", clear: { availableOnly: false } });

  return (
    <div className="filters">
      <div className="filters-top">
        <button id="filters-toggle" className="btn btn-line filters-toggle" aria-expanded={open} aria-controls="filters-panel" onClick={() => setOpen(!open)}>
          <SlidersHorizontal size={18} aria-hidden /> Filters{active.length > 0 && ` (${active.length})`}
        </button>
        <label className="sort" htmlFor="sort">
          <span>Sort by</span>
          <select id="sort" value={f.sort} onChange={(e) => set({ sort: e.target.value as SortKey })}>
            {Object.entries(SORT_LABEL).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
      </div>

      <div id="filters-panel" className={open ? "filters-panel is-open" : "filters-panel"}>
        <label className="field" htmlFor="filter-area">
          <span>Location</span>
          <select id="filter-area" value={f.area} onChange={(e) => set({ area: e.target.value })}>
            <option value="">All areas</option>
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label className="field" htmlFor="filter-type">
          <span>Property type</span>
          <select id="filter-type" value={f.type} onChange={(e) => set({ type: e.target.value as PropertyType | "" })}>
            <option value="">All types</option>
            {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t].many}</option>)}
          </select>
        </label>
        <Segments label="Bedrooms" name="bedrooms" value={String(f.bedrooms)} onChange={(v) => set({ bedrooms: Number(v) })}
          options={[["0", "Any"], ["1", "1+"], ["2", "2+"], ["3", "3+"], ["4", "4+"]]} />
        {!lockedStay && (
          <Segments label="Rental" name="stay" value={f.stay} onChange={(v) => set({ stay: v as Filters["stay"] })}
            options={[["", "Any"], ["daily", "Daily"], ["monthly", "Monthly"]]} />
        )}
        <label className="switch" htmlFor="filter-available">
          <input id="filter-available" type="checkbox" role="switch" checked={f.availableOnly} onChange={(e) => set({ availableOnly: e.target.checked })} />
          <span>Available only</span>
        </label>
      </div>

      {active.length > 0 && (
        <div className="chips">
          {active.map((c) => (
            <button key={c.label} onClick={() => set(c.clear)}>{c.label}<X size={15} aria-hidden /><span className="sr">, remove filter</span></button>
          ))}
          <button className="chips-clear" onClick={() => onChange({ ...NO_FILTERS, sort: f.sort })}>Clear all</button>
        </div>
      )}
    </div>
  );
}

interface SegmentsProps { label: string; name: string; value: string; options: [string, string][]; onChange: (v: string) => void }

export function Segments({ label, name, value, options, onChange }: SegmentsProps) {
  return (
    <fieldset className="field segments">
      <legend>{label}</legend>
      <div>
        {options.map(([v, text]) => (
          <label key={v} htmlFor={`${name}-${v || "any"}`}>
            <input id={`${name}-${v || "any"}`} type="radio" name={name} checked={value === v} onChange={() => onChange(v)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
