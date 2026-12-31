import qrcode from "qrcode-generator";
import { useState, type FormEvent } from "react";
import { Logo } from "../components/Logo";
import { checkPassword } from "../shared/validate";
import type { AdminApi } from "./api";
import { Field } from "./Field";

export function SignIn({ api, mode, onDone }: { api: AdminApi; mode: "setup" | "login"; onDone: () => void }) {
  const [v, setV] = useState({ code: "", email: "", password: "", totp: "" });
  const [secret, setSecret] = useState<{ secret: string; uri: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const input = (key: keyof typeof v, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, hint?: string) => (
    <Field id={`in-${key}`} label={label} hint={hint}><input id={`in-${key}`} required {...props} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} /></Field>
  );
  const totp = input("totp", "Telefondakı 6 rəqəmli kod", { inputMode: "numeric", autoComplete: "one-time-code", maxLength: 6 });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "setup" && !secret) { const weak = checkPassword(v.password); if (weak) return setError(weak); }
    setBusy(true);
    try {
      if (mode === "login") { await api.login(v); onDone(); }
      else if (!secret) setSecret(await api.setup(v));
      else { await api.confirmSetup(v); onDone(); }
    } catch (x) { setError((x as Error).message); setV((old) => ({ ...old, totp: "" })); }
    setBusy(false);
  }

  return (
    <div className="admin a-center" lang="az">
      <form className="a-sign" onSubmit={submit}>
        <Logo />
        <h1>{mode === "login" ? "Admin panelə giriş" : secret ? "Telefonu qoşun" : "Admin hesabını yaradın"}</h1>
        {mode === "login" && <>
          {input("email", "E-poçt", { type: "email", autoComplete: "username" })}
          {input("password", "Parol", { type: "password", autoComplete: "current-password" })}
          {totp}
        </>}
        {mode === "setup" && !secret && <>
          {input("code", "Quraşdırma kodu", { autoComplete: "off", autoCapitalize: "characters" }, "Coolify-da homes tətbiqinin Logs bölməsində yazılıb")}
          {input("email", "E-poçt", { type: "email", autoComplete: "username" })}
          {input("password", "Parol", { type: "password", autoComplete: "new-password" }, "Ən azı 12 simvol")}
        </>}
        {secret && <>
          <p>Google Authenticator və ya oxşar tətbiqlə bu kodu skan edin.</p>
          <Qr text={secret.uri} />
          <p className="a-hint">Skan alınmırsa, açarı əllə yazın: <code>{secret.secret.match(/.{4}/g)!.join(" ")}</code></p>
          {totp}
        </>}
        {error && <p className="a-error" role="alert">{error}</p>}
        <button className="btn btn-main btn-wide" disabled={busy}>{mode === "login" ? "Daxil ol" : secret ? "Təsdiqlə" : "Davam et"}</button>
      </form>
    </div>
  );
}

function Qr({ text }: { text: string }) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let path = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
  return <svg className="a-qr" viewBox={`-3 -3 ${n + 6} ${n + 6}`} role="img" aria-label="QR kod"><path d={path} /></svg>;
}
