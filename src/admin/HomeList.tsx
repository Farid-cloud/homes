import { ImageOff, Pencil, Plus, Star } from "lucide-react";
import { useState } from "react";
import { photoUrl } from "../lib/images";
import { hrefFor } from "../lib/router";
import type { AdminProperty, AvailabilityStatus } from "../types/property";
import { STATUS_AZ, STAY_AZ, TYPE_AZ } from "./labels";

type Show = "all" | AvailabilityStatus | "hidden";

interface Props {
  homes: AdminProperty[] | null;
  onEdit: (home: AdminProperty | "new") => void;
  onSave: (home: AdminProperty, message: string) => Promise<void>;
}

export function HomeList({ homes, onEdit, onSave }: Props) {
  const [show, setShow] = useState<Show>("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState("");
  if (!homes) return <div className="loading" />;

  const fits = (h: AdminProperty, s: Show) => s === "all" || (s === "hidden" ? !h.published : h.published && h.availability.status === s);
  const tabs: [Show, string][] = [["all", "Hamısı"], ["available", STATUS_AZ.available], ["reserved", STATUS_AZ.reserved], ["rented", STATUS_AZ.rented], ["hidden", "Gizli"]];
  const q = search.trim().toLocaleLowerCase("az");
  const rows = homes.filter((h) => fits(h, show) && (!q || `${h.title} ${h.area}`.toLocaleLowerCase("az").includes(q)));
  const change = async (h: AdminProperty, message: string) => { setBusy(h.id); await onSave(h, message); setBusy(""); };

  return (
    <>
      <div className="a-title">
        <h1>Evlər</h1>
        <button className="btn btn-main" onClick={() => onEdit("new")}><Plus size={20} aria-hidden /> Yeni ev</button>
      </div>
      <div className="a-tools">
        <div className="a-tabs" role="group" aria-label="Status üzrə">
          {tabs.map(([key, label]) => (
            <button key={key} aria-pressed={show === key} onClick={() => setShow(key)}>{label} <b>{homes.filter((h) => fits(h, key)).length}</b></button>
          ))}
        </div>
        <input id="home-search" type="search" placeholder="Ad və ya ərazi" aria-label="Evlərdə axtar" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {rows.length === 0 ? (
        <p className="a-empty">{homes.length ? "Bu seçimə uyğun ev yoxdur." : "Hələ ev yoxdur. \"Yeni ev\" düyməsi ilə birincisini əlavə edin."}</p>
      ) : (
        <ul className="a-list">
          {rows.map((h) => (
            <li key={h.id} className={h.published ? undefined : "is-hidden"} aria-busy={busy === h.id}>
              <button className="a-open" onClick={() => onEdit(h)}>
                <span className="a-thumb">{h.photos[0] ? <img src={photoUrl(h.photos[0].id, 1080)} alt="" loading="lazy" /> : <ImageOff size={22} aria-hidden />}</span>
                <span>
                  <strong>{h.title}</strong>
                  <span>{TYPE_AZ[h.type]}, {h.area}, {h.stays.map((s) => STAY_AZ[s]).join(" və ").toLocaleLowerCase("az")}</span>
                </span>
              </button>
              <div className="a-quick">
                <select id={`status-${h.id}`} aria-label={`${h.title}: status`} data-status={h.availability.status} disabled={busy === h.id} value={h.availability.status}
                  onChange={(e) => { const status = e.target.value as AvailabilityStatus; void change({ ...h, availability: { status, ...(status !== "available" && h.availability.from && { from: h.availability.from }) } }, `${h.title}: ${STATUS_AZ[status].toLocaleLowerCase("az")}`); }}>
                  {Object.entries(STATUS_AZ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="a-icon" aria-pressed={h.featured} disabled={busy === h.id} title={h.featured ? "Ana səhifədən çıxar" : "Ana səhifədə göstər"}
                  aria-label={`${h.title}: ana səhifədə göstər`} onClick={() => void change({ ...h, featured: !h.featured }, h.featured ? `${h.title} ana səhifədən çıxarıldı` : `${h.title} ana səhifəyə əlavə edildi`)}>
                  <Star size={20} fill={h.featured ? "currentColor" : "none"} aria-hidden />
                </button>
                <button className="a-icon" title="Redaktə et" aria-label={`${h.title}: redaktə et`} onClick={() => onEdit(h)}><Pencil size={19} aria-hidden /></button>
                {h.published ? <a href={hrefFor({ page: "property", slug: h.slug })}>Saytda bax</a> : <span className="a-hidden-tag">Gizli</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="a-hint">Ulduzlu evlər ana səhifədə görünür, ən çoxu 6 ev. Status dəyişəndə sayt dərhal yenilənir.</p>
    </>
  );
}
