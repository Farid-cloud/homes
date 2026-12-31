import { ArrowLeft, ArrowRight, ChevronLeft, ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import coast from "../data/coastline.json";
import { todayIso } from "../lib/format";
import { photoUrl } from "../lib/images";
import { checkProperty, type Errors } from "../shared/validate";
import { AMENITIES, PROPERTY_TYPES, type AdminProperty, type AvailabilityStatus, type PropertyType, type Stay } from "../types/property";
import { ApiError, type AdminApi, type Draft } from "./api";
import { Field } from "./Field";
import { AMENITY_AZ, STATUS_AZ, STAY_AZ, TYPE_AZ } from "./labels";

const EMPTY: Draft = {
  title: "", type: "apartment", stays: ["monthly"], area: "", city: "Baku", coordinates: { lat: 40.3777, lng: 49.892 }, bedrooms: 1, bathrooms: 1, sizeM2: 60, maxGuests: 2,
  floor: "", parking: "", furnishing: "Fully furnished", minStay: {}, availability: { status: "available" }, featured: false, summary: "", description: [], areaNote: "", amenities: [], photos: [], published: true,
};

interface Props {
  api: AdminApi;
  home: AdminProperty | null;
  onDirty: (dirty: boolean) => void;
  onError: (e: unknown) => void;
  onClose: () => void;
  onSaved: (p: AdminProperty) => void;
  onRemoved: (p: AdminProperty) => void;
}

export function Editor({ api, home, onDirty, onError, onClose, onSaved, onRemoved }: Props) {
  const [d, setD] = useState<Draft>(home ?? EMPTY);
  const [text, setText] = useState((home?.description ?? []).join("\n\n"));
  const [errors, setErrors] = useState<Errors>({});
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [ask, setAsk] = useState<"close" | "remove" | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const touch = () => { setChanged(true); onDirty(true); };
  const set = (patch: Partial<Draft>) => {
    setD((old) => ({ ...old, ...patch }));
    setErrors((old) => Object.fromEntries(Object.entries(old).filter(([k]) => !(k in patch))));
    touch();
  };
  const showErrors = (e: Errors) => {
    setErrors(e);
    requestAnimationFrame(() => form.current?.querySelector(".has-error")?.scrollIntoView({ block: "center" }));
  };

  async function save() {
    const draft: Draft = { ...d, description: text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) };
    const checked = checkProperty(draft as unknown as Record<string, unknown>, true);
    if (!checked.ok) return showErrors(checked.errors);
    setBusy(true);
    try { onSaved(await api.save(draft)); }
    catch (e) { if (e instanceof ApiError && Object.keys(e.errors).length) showErrors(e.errors); else onError(e); setBusy(false); }
  }

  async function addPhotos(files: FileList | null) {
    const list = [...(files ?? [])];
    setUploading(list.length);
    for (const file of list) {
      try {
        const photo = await api.upload(file);
        setD((old) => ({ ...old, photos: [...old.photos, photo] }));
        setErrors(({ photos: _, ...rest }) => rest);
        touch();
      } catch (e) { onError(e instanceof ApiError && e.status !== 401 ? new Error(`${file.name}: ${e.message}`) : e); }
      setUploading((n) => n - 1);
    }
  }
  const move = (from: number, to: number) => { const photos = [...d.photos]; photos.splice(to, 0, ...photos.splice(from, 1)); set({ photos }); };

  const number = (key: "bedrooms" | "bathrooms" | "sizeM2" | "maxGuests", label: string, min: number, hint?: string) => (
    <Field id={key} label={label} hint={hint} error={errors[key]}>
      <input id={key} type="number" inputMode="numeric" min={min} value={Number.isNaN(d[key]) ? "" : d[key]} onChange={(e) => set({ [key]: e.target.valueAsNumber })} />
    </Field>
  );
  const line = (key: "title" | "area" | "floor" | "parking" | "furnishing", label: string, placeholder: string, wide = false) => (
    <Field id={key} label={label} error={errors[key]} wide={wide}>
      <input id={key} value={d[key] ?? ""} placeholder={placeholder} onChange={(e) => set({ [key]: e.target.value })} />
    </Field>
  );

  return (
    <form ref={form} className="a-editor" noValidate onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="a-bar">
        <div className="a-wrap">
          <button type="button" className="a-back" onClick={() => (changed ? setAsk("close") : onClose())}><ChevronLeft size={20} aria-hidden /> Evlər</button>
          <label className="switch" htmlFor="published">
            <input id="published" type="checkbox" role="switch" checked={d.published} onChange={(e) => set({ published: e.target.checked })} />
            <span>Saytda görünsün</span>
          </label>
          <button className="btn btn-main" disabled={busy || uploading > 0}>{busy ? "Saxlanır…" : "Yadda saxla"}</button>
        </div>
      </div>

      <div className="a-wrap a-main">
        <h1>{home ? home.title : "Yeni ev"}</h1>
        <p className="a-hint">Sayt ingiliscədir, ona görə ad və təsvirləri ingiliscə yazın.</p>

        <section>
          <h2>Şəkillər</h2>
          <div className={errors.photos ? "has-error" : undefined}>
            <ul className="a-photos">
              {d.photos.map((p, i) => (
                <li key={p.id}>
                  <img src={photoUrl(p.id, 1080)} alt={p.alt || `Şəkil ${i + 1}`} />
                  {i === 0 && <span>Əsas şəkil</span>}
                  <div>
                    <button type="button" disabled={i === 0} aria-label={`Şəkil ${i + 1}: əvvələ`} onClick={() => move(i, i - 1)}><ArrowLeft size={18} aria-hidden /></button>
                    <button type="button" disabled={i === d.photos.length - 1} aria-label={`Şəkil ${i + 1}: sonraya`} onClick={() => move(i, i + 1)}><ArrowRight size={18} aria-hidden /></button>
                    <button type="button" aria-label={`Şəkil ${i + 1}: sil`} onClick={() => set({ photos: d.photos.filter((x) => x.id !== p.id) })}><X size={18} aria-hidden /></button>
                  </div>
                  <input id={`alt-${i}`} aria-label={`Şəkil ${i + 1}: təsvir`} placeholder="Şəkildə nə var?" value={p.alt} onChange={(e) => set({ photos: d.photos.map((x) => (x.id === p.id ? { ...x, alt: e.target.value } : x)) })} />
                </li>
              ))}
              <li className="a-add">
                <label htmlFor="add-photos"><ImagePlus size={28} aria-hidden />{uploading ? `Yüklənir, qalıb: ${uploading}` : "Şəkil əlavə et"}</label>
                <input id="add-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading > 0} onChange={(e) => { void addPhotos(e.target.files).then(() => { e.target.value = ""; }); }} />
              </li>
            </ul>
            {errors.photos && <p className="a-error">{errors.photos}</p>}
          </div>
          <p className="a-hint">Ən yaxşısı 4 və daha çox üfüqi şəkildir. Ölçü avtomatik düzəlir.</p>
        </section>

        <section>
          <h2>Mövcudluq</h2>
          <div className="a-grid">
            <Field id="status" label="Status">
              <select id="status" value={d.availability.status} onChange={(e) => set({ availability: { ...d.availability, status: e.target.value as AvailabilityStatus } })}>
                {Object.entries(STATUS_AZ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            {d.availability.status !== "available" && (
              <Field id="from" label="Nə vaxt boşalır" hint="Bilmirsinizsə, boş saxlayın">
                <input id="from" type="date" min={todayIso()} value={d.availability.from ?? ""} onChange={(e) => set({ availability: { ...d.availability, from: e.target.value || undefined } })} />
              </Field>
            )}
            <label className="switch" htmlFor="featured">
              <input id="featured" type="checkbox" role="switch" checked={d.featured} onChange={(e) => set({ featured: e.target.checked })} />
              <span>Ana səhifədə göstər</span>
            </label>
          </div>
        </section>

        <section>
          <h2>Əsas məlumat</h2>
          <div className="a-grid">
            {line("title", "Ad", "Seaside Apartment", true)}
            <Field id="type" label="Tip" error={errors.type}>
              <select id="type" value={d.type} onChange={(e) => set({ type: e.target.value as PropertyType })}>{PROPERTY_TYPES.map((t) => <option key={t} value={t}>{TYPE_AZ[t]}</option>)}</select>
            </Field>
            <fieldset className={`a-field${errors.stays ? " has-error" : ""}`}>
              <legend>Kirayə növü</legend>
              <div className="a-checks">
                {(["daily", "monthly"] as Stay[]).map((s) => (
                  <label key={s} htmlFor={`stay-${s}`}><input id={`stay-${s}`} type="checkbox" checked={d.stays.includes(s)} onChange={(e) => set({ stays: e.target.checked ? [...d.stays, s] : d.stays.filter((x) => x !== s) })} />{STAY_AZ[s]}</label>
                ))}
              </div>
              {errors.stays && <p className="a-error">{errors.stays}</p>}
            </fieldset>
            {number("bedrooms", "Yataq otağı", 0, "Studio üçün 0")}
            {number("bathrooms", "Hamam", 1)}
            {number("sizeM2", "Sahə, m²", 5)}
            {number("maxGuests", "Neçə nəfərlik", 1)}
            {line("floor", "Mərtəbə", "9th of 14")}
            {line("parking", "Parkinq", "1 space, underground")}
            {line("furnishing", "Mebel", "Fully furnished")}
            {d.stays.map((s) => (
              <Field key={s} id={`min-${s}`} label={`Ən qısa müddət, ${STAY_AZ[s].toLocaleLowerCase("az")}`}>
                <input id={`min-${s}`} value={d.minStay[s] ?? ""} placeholder={s === "daily" ? "2 nights" : "3 months"} onChange={(e) => set({ minStay: { ...d.minStay, [s]: e.target.value } })} />
              </Field>
            ))}
          </div>
        </section>

        <section>
          <h2>Təsvir</h2>
          <div className="a-grid">
            <Field id="summary" label="Bir cümlə ilə" error={errors.summary} hint={`${d.summary.length} / 200`} wide>
              <textarea id="summary" rows={2} maxLength={200} value={d.summary} onChange={(e) => set({ summary: e.target.value })} />
            </Field>
            <Field id="description" label="Ətraflı" hint="Abzaslar arasında boş sətir qoyun" wide>
              <textarea id="description" rows={8} value={text} onChange={(e) => { setText(e.target.value); touch(); }} />
            </Field>
          </div>
        </section>

        <section>
          <h2>Şərait</h2>
          <div className="a-checks a-amenities">
            {AMENITIES.map((a, i) => (
              <label key={a} htmlFor={`am-${i}`}><input id={`am-${i}`} type="checkbox" checked={d.amenities.includes(a)} onChange={(e) => set({ amenities: e.target.checked ? [...d.amenities, a] : d.amenities.filter((x) => x !== a) })} />{AMENITY_AZ[a]}</label>
            ))}
          </div>
        </section>

        <section>
          <h2>Yer</h2>
          <div className="a-grid">
            {line("area", "Ərazi", "Sahil")}
            <Field id="areaNote" label="Ətraf haqqında" wide>
              <textarea id="areaNote" rows={2} value={d.areaNote} placeholder="Five minutes on foot from the metro." onChange={(e) => set({ areaNote: e.target.value })} />
            </Field>
          </div>
          <PointPicker value={d.coordinates} error={errors.coordinates} onChange={(coordinates) => set({ coordinates })} />
        </section>

        {home && (
          <section>
            <h2>Evi sil</h2>
            <p>Ev və şəkilləri həmişəlik silinir. Müvəqqəti gizlətmək üçün "Saytda görünsün" düyməsini söndürün.</p>
            <button type="button" className="btn a-danger" onClick={() => setAsk("remove")}>Evi sil</button>
          </section>
        )}
      </div>

      {ask && (
        <dialog className="a-dialog" ref={(el) => { if (el && !el.open) el.showModal(); }} onClose={() => setAsk(null)} aria-labelledby="ask-title">
          <h2 id="ask-title">{ask === "close" ? "Dəyişikliklər saxlanmayıb" : `${home?.title} silinsin?`}</h2>
          <p>{ask === "close" ? "Çıxsanız, etdiyiniz dəyişikliklər itəcək." : "Bunu geri qaytarmaq olmur."}</p>
          <div className="actions">
            <button type="button" className="btn btn-line" onClick={() => setAsk(null)}>{ask === "close" ? "Redaktəyə qayıt" : "Saxla"}</button>
            <button type="button" className="btn a-danger" disabled={busy} onClick={async () => {
              if (ask === "close") return onClose();
              setBusy(true);
              try { await api.remove(home!.id); onRemoved(home!); } catch (e) { onError(e); setBusy(false); setAsk(null); }
            }}>{ask === "close" ? "Çıx, saxlama" : "Həmişəlik sil"}</button>
          </div>
        </dialog>
      )}
    </form>
  );
}

const k = Math.cos((40.41 * Math.PI) / 180);
const scale = coast.width / ((coast.east - coast.west) * k);

/** Tap the map for a rough spot, or paste a Google Maps link or coordinates for an exact one. */
function PointPicker({ value, error, onChange }: { value: { lat: number; lng: number }; error?: string; onChange: (v: { lat: number; lng: number }) => void }) {
  const [raw, setRaw] = useState("");
  const [bad, setBad] = useState(false);
  const round = (n: number) => Math.round(n * 1e5) / 1e5;
  const read = (v: string) => {
    setRaw(v);
    const m = v.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ?? v.match(/(-?\d{1,2}\.\d{3,})\s*(?:,|%2C)\s*(-?\d{1,3}\.\d{3,})/);
    setBad(Boolean(v.trim()) && !m);
    if (m) onChange({ lat: round(Number(m[1])), lng: round(Number(m[2])) });
  };
  const x = (((value.lng - coast.west) * k * scale) / coast.width) * 100;
  const y = (((coast.north - value.lat) * scale) / coast.height) * 100;

  return (
    <div className="a-point">
      <button type="button" className="map" aria-label="Xəritədə yer seç" onClick={(e) => {
        if (!e.detail) return; // keyboard users have the field below
        const box = e.currentTarget.getBoundingClientRect();
        onChange({ lat: round(coast.north - (((e.clientY - box.top) / box.height) * coast.height) / scale), lng: round(coast.west + (((e.clientX - box.left) / box.width) * coast.width) / (k * scale)) });
      }}>
        <svg viewBox={`0 0 ${coast.width} ${coast.height}`} aria-hidden="true"><path d={coast.path} /></svg>
        {x >= 0 && x <= 100 && y >= 0 && y <= 100 && <span className="pin pin-focus" style={{ left: `${x}%`, top: `${y}%` }} />}
      </button>
      <Field id="point" label="Google Maps linki və ya koordinat" error={error ?? (bad ? "Linkdə koordinat tapılmadı. Google Maps-da yeri basıb saxlayın və çıxan rəqəmləri bura köçürün." : undefined)}
        hint={<>Seçilmiş nöqtə: {value.lat}, {value.lng}. <a href={`https://www.google.com/maps/search/?api=1&query=${value.lat},${value.lng}`} target="_blank" rel="noopener">Xəritədə yoxla</a></>}>
        <input id="point" value={raw} placeholder="40.3725, 49.8475" onChange={(e) => read(e.target.value)} />
      </Field>
    </div>
  );
}
