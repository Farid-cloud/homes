import { useState } from "react";
import { availabilityText, plural, todayIso } from "../lib/format";
import { propertyMessage, type Enquiry } from "../lib/whatsapp";
import type { Property, Stay } from "../types/property";
import { Segments } from "./FilterBar";
import { WhatsAppButton } from "./WhatsAppButton";

/** Visitors see the exact message before WhatsApp opens. Every field is optional. */
export function EnquiryPanel({ property: p }: { property: Property }) {
  const [e, setE] = useState<Enquiry>({ stay: p.stays[0] });
  const set = (patch: Partial<Enquiry>) => setE((old) => ({ ...old, ...patch }));
  const earliest = [todayIso(), p.availability.from ?? ""].sort().at(-1)!;
  const daily = e.stay === "daily";

  return (
    <aside className="enquiry" id="enquiry" aria-label="Ask about this home">
      <h2>Ask about this home</h2>
      <p className={`status status-${p.availability.status}`}>{availabilityText(p)}</p>

      <div className="enquiry-fields">
        {p.stays.length > 1 && (
          <Segments label="Rental" name="enquiry-stay" value={e.stay ?? ""} onChange={(v) => set({ stay: v as Stay, to: undefined, months: undefined })}
            options={[["daily", "Daily"], ["monthly", "Monthly"]]} />
        )}
        <label className="field" htmlFor="enquiry-from">
          <span>{daily ? "Arriving" : "Moving in"}</span>
          <input id="enquiry-from" type="date" min={earliest} value={e.from ?? ""}
            onChange={(ev) => { const from = ev.target.value || undefined; set({ from, to: e.to && from && e.to > from ? e.to : undefined }); }} />
        </label>
        {daily ? (
          <label className="field" htmlFor="enquiry-to">
            <span>Leaving</span>
            <input id="enquiry-to" type="date" min={e.from ?? earliest} value={e.to ?? ""} disabled={!e.from} onChange={(ev) => set({ to: ev.target.value || undefined })} />
          </label>
        ) : (
          <label className="field" htmlFor="enquiry-months">
            <span>For how long</span>
            <select id="enquiry-months" value={e.months ?? ""} onChange={(ev) => set({ months: Number(ev.target.value) || undefined })}>
              <option value="">Not sure yet</option>
              {[1, 2, 3, 6, 12].map((m) => <option key={m} value={m}>{plural(m, "month")}</option>)}
            </select>
          </label>
        )}
        <label className="field" htmlFor="enquiry-guests">
          <span>Guests</span>
          <select id="enquiry-guests" value={e.guests ?? ""} onChange={(ev) => set({ guests: Number(ev.target.value) || undefined })}>
            <option value="">Not sure yet</option>
            {Array.from({ length: p.maxGuests }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
      </div>

      <div className="bubble-wrap">
        <p className="bubble-label">Your message</p>
        <p className="bubble" aria-live="polite">{propertyMessage(p, e)}</p>
      </div>
      <WhatsAppButton message={propertyMessage(p, e)} className="btn-wide">Send on WhatsApp</WhatsAppButton>
      <p className="enquiry-note">Ask us about rates and dates in the chat. You can edit the message before sending.</p>
    </aside>
  );
}
