import type { AdminProperty, Photo, Settings } from "../types/property";
import type { Errors } from "../shared/validate";

export type Session = { state: "setup" | "login" } | { state: "ready"; email: string };
export type Draft = Omit<AdminProperty, "id" | "slug" | "listedOn"> & { id?: string };
export interface Activity { at: number; what: string }

export class ApiError extends Error {
  status: number;
  errors: Errors;
  constructor(message: string, status: number, errors: Errors = {}) { super(message); this.status = status; this.errors = errors; }
}

export interface AdminApi {
  session(): Promise<Session>;
  setup(v: { code: string; email: string; password: string }): Promise<{ secret: string; uri: string }>;
  confirmSetup(v: { code: string; totp: string }): Promise<void>;
  login(v: { email: string; password: string; totp: string }): Promise<void>;
  logout(): Promise<void>;
  list(): Promise<AdminProperty[]>;
  save(draft: Draft): Promise<AdminProperty>;
  remove(id: string): Promise<void>;
  upload(file: File): Promise<Photo>;
  settings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<Settings>;
  changePassword(v: { current: string; next: string }): Promise<void>;
  activity(): Promise<Activity[]>;
}

async function call<T>(method: string, path: string, data?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin${path}`, data instanceof FormData ? { method, body: data } : { method, headers: data ? { "Content-Type": "application/json" } : {}, body: data ? JSON.stringify(data) : undefined });
  } catch {
    throw new ApiError("Serverlə əlaqə yoxdur. İnterneti yoxlayıb təkrar edin.", 0);
  }
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(out.error ?? "Xəta baş verdi", res.status, out.errors);
  return out as T;
}

export const httpApi: AdminApi = {
  session: () => call("GET", "/session"),
  setup: (v) => call("POST", "/setup", v),
  confirmSetup: (v) => call("POST", "/setup/confirm", v),
  login: (v) => call("POST", "/login", v),
  logout: () => call("POST", "/logout", {}),
  list: () => call("GET", "/properties"),
  save: ({ id, ...p }) => (id ? call("PUT", `/properties/${id}`, p) : call("POST", "/properties", p)),
  remove: (id) => call("DELETE", `/properties/${id}`),
  upload: (file) => { const f = new FormData(); f.set("file", file); return call("POST", "/photos", f); },
  settings: () => call("GET", "/settings"),
  saveSettings: (s) => call("PUT", "/settings", s),
  changePassword: (v) => call("POST", "/password", v),
  activity: () => call("GET", "/activity"),
};
