import { useEffect, useState } from "react";
import { checkPassword } from "../shared/validate";
import type { Activity, AdminApi } from "./api";
import { Field } from "./Field";

interface Props { api: AdminApi; email: string; onError: (e: unknown) => void; onDone: (text: string) => void; onSignedOut: () => void }

export function Account({ api, email, onError, onDone, onSignedOut }: Props) {
  const [log, setLog] = useState<Activity[]>([]);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { api.activity().then(setLog, onError); }, [api, onError]);
  const when = new Intl.DateTimeFormat("az", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

  return (
    <>
      <div className="a-title">
        <h1>Hesab</h1>
        <button className="btn btn-line" onClick={() => api.logout().then(onSignedOut, onError)}>Çıxış</button>
      </div>
      <p>{email}</p>
      <div className="a-two">
        <form noValidate onSubmit={async (e) => {
          e.preventDefault();
          const weak = checkPassword(next);
          setError(weak ?? "");
          if (weak) return;
          try { await api.changePassword({ current, next }); setCurrent(""); setNext(""); onDone("Parol dəyişdirildi. Digər cihazlardan çıxış edildi."); } catch (x) { onError(x); }
        }}>
          <h2>Parolu dəyiş</h2>
          <Field id="current" label="Hazırkı parol"><input id="current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
          <Field id="next" label="Yeni parol" hint="Ən azı 12 simvol" error={error}><input id="next" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></Field>
          <button className="btn btn-main">Parolu dəyiş</button>
        </form>
        <section>
          <h2>Son əməliyyatlar</h2>
          <ol className="a-log">{log.map((a, i) => <li key={i}><span>{a.what}</span><time>{when.format(a.at)}</time></li>)}</ol>
        </section>
      </div>
    </>
  );
}
