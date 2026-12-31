import { useEffect, useState } from "react";
import type { Errors } from "../shared/validate";
import type { Settings } from "../types/property";
import { ApiError, type AdminApi } from "./api";
import { Field } from "./Field";

export function SettingsForm({ api, onSaved, onError }: { api: AdminApi; onSaved: (s: Settings) => void; onError: (e: unknown) => void }) {
  const [s, setS] = useState<Settings | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.settings().then(setS, onError); }, [api, onError]);
  if (!s) return <div className="loading" />;

  const line = (key: "whatsapp" | "phoneDisplay" | "email" | "address" | "hours", label: string, hint?: string) => (
    <Field id={key} label={label} hint={hint} error={errors[key]}>
      <input id={key} inputMode={key === "whatsapp" ? "tel" : key === "email" ? "email" : undefined} value={s[key]} onChange={(e) => setS({ ...s, [key]: e.target.value })} />
    </Field>
  );
  const social = (key: "instagram" | "tiktok", label: string) => (
    <Field id={key} label={label} error={errors[key]}>
      <input id={key} autoCapitalize="none" value={s[key].handle} onChange={(e) => setS({ ...s, [key]: { ...s[key], handle: e.target.value } })} />
    </Field>
  );

  return (
    <form noValidate onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true); setErrors({});
      try { const saved = await api.saveSettings(s); setS(saved); onSaved(saved); }
      catch (x) { if (x instanceof ApiError && Object.keys(x.errors).length) setErrors(x.errors); else onError(x); }
      setBusy(false);
    }}>
      <h1>Əlaqə</h1>
      <p className="a-hint">Saytdakı bütün WhatsApp düymələri bu nömrəyə yazır.</p>
      <section className="a-grid">
        {line("whatsapp", "WhatsApp nömrəsi", "Ölkə kodu ilə: 994501234567")}
        {line("phoneDisplay", "Saytda görünən nömrə")}
        {line("email", "E-poçt")}
        {line("address", "Ünvan")}
        {line("hours", "İş saatları")}
        {social("instagram", "Instagram hesabı")}
        {social("tiktok", "TikTok hesabı")}
      </section>
      <div className="actions">
        <button className="btn btn-main" disabled={busy}>{busy ? "Saxlanır…" : "Yadda saxla"}</button>
        <a className="btn btn-line" href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">Nömrəni WhatsApp-da yoxla</a>
      </div>
    </form>
  );
}
