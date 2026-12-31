import { useCallback, useEffect, useState } from "react";
import { Logo } from "../components/Logo";
import { applySettings } from "../config/site";
import { isDemo } from "../data/propertyRepository";
import { hrefFor } from "../lib/router";
import { useCatalog } from "../lib/store";
import type { AdminProperty } from "../types/property";
import { Account } from "./Account";
import "./admin.css";
import { ApiError, httpApi, type AdminApi, type Session } from "./api";
import { demoApi } from "./demoApi";
import { Editor } from "./Editor";
import { HomeList } from "./HomeList";
import { SettingsForm } from "./SettingsForm";
import { SignIn } from "./SignIn";

const api: AdminApi = isDemo ? demoApi : httpApi;
type Tab = "homes" | "contact" | "account";
const TABS: [Tab, string][] = [["homes", "Evlər"], ["contact", "Əlaqə"], ["account", "Hesab"]];

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [problem, setProblem] = useState("");
  const check = useCallback(() => { api.session().then((s) => { setSession(s); setProblem(""); }, (e: Error) => setProblem(e.message)); }, []);
  useEffect(() => { document.title = "Admin panel"; check(); }, [check]);

  if (problem) return <div className="admin a-center"><p role="alert">{problem}</p><button className="btn btn-main" onClick={check}>Yenidən yoxla</button></div>;
  if (!session) return <div className="admin loading" />;
  if (session.state !== "ready") return <SignIn api={api} mode={session.state} onDone={check} />;
  return <Panel email={session.email} onSignedOut={() => setSession({ state: "login" })} />;
}

function Panel({ email, onSignedOut }: { email: string; onSignedOut: () => void }) {
  const { reload } = useCatalog();
  const [tab, setTab] = useState<Tab>("homes");
  const [homes, setHomes] = useState<AdminProperty[] | null>(null);
  const [editing, setEditing] = useState<AdminProperty | "new" | null>(null);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);

  /** One place for failures: an expired session goes back to sign-in, the rest is shown. */
  const fail = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) return onSignedOut();
    setToast({ text: e instanceof Error ? e.message : "Xəta baş verdi", bad: true });
  }, [onSignedOut]);
  const refresh = useCallback(async () => { try { setHomes(await api.list()); reload(); } catch (e) { fail(e); } }, [fail, reload]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { if (!toast || toast.bad) return; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async (p: AdminProperty, message: string) => {
    try { await api.save(p); await refresh(); setToast({ text: message }); } catch (e) { fail(e); }
  };

  const header = (
    <header className="a-head">
      <div className="a-wrap">
        <Logo />
        <nav aria-label="Admin">
          {TABS.map(([key, label]) => (
            <button key={key} aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)}>{label}</button>
          ))}
        </nav>
        {!isDemo && <a href={hrefFor({ page: "home" })} target="_blank" rel="noopener">Sayta bax</a>}
      </div>
    </header>
  );

  return (
    <div className="admin" lang="az">
      {!editing && header}
      {editing ? (
        <Editor
          api={api} home={editing === "new" ? null : editing} onDirty={setDirty} onError={fail}
          onClose={() => { setEditing(null); setDirty(false); window.scrollTo(0, 0); }}
          onSaved={async (p) => { setEditing(null); setDirty(false); window.scrollTo(0, 0); await refresh(); setToast({ text: `Yadda saxlandı: ${p.title}` }); }}
          onRemoved={async (p) => { setEditing(null); setDirty(false); window.scrollTo(0, 0); await refresh(); setToast({ text: `Silindi: ${p.title}` }); }}
        />
      ) : (
        <main className="a-wrap a-main">
          {tab === "homes" && <HomeList homes={homes} onEdit={(h) => { setEditing(h); window.scrollTo(0, 0); }} onSave={save} />}
          {tab === "contact" && <SettingsForm api={api} onError={fail} onSaved={(s) => { applySettings(s); reload(); setToast({ text: "Əlaqə məlumatları yadda saxlandı" }); }} />}
          {tab === "account" && <Account api={api} email={email} onError={fail} onDone={(text) => setToast({ text })} onSignedOut={onSignedOut} />}
        </main>
      )}
      <div className="a-toast-area" role="status">
        {toast && <p className={toast.bad ? "a-toast is-bad" : "a-toast"}>{toast.text}<button onClick={() => setToast(null)}>Bağla</button></p>}
      </div>
    </div>
  );
}
