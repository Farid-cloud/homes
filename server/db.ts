import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { AdminProperty, Property, Settings } from "../src/types/property.ts";

export const DATA = process.env.DATA_DIR ?? "./data";
export const PHOTOS = join(DATA, "photos");
mkdirSync(PHOTOS, { recursive: true });

export const db = new DatabaseSync(join(DATA, "homes.db"));
db.exec(`
  PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS properties (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, position INTEGER NOT NULL, body TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS admin (id INTEGER PRIMARY KEY CHECK (id = 1), email TEXT NOT NULL, hash TEXT NOT NULL, totp TEXT NOT NULL, last_step INTEGER NOT NULL DEFAULT 0, ready INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, seen INTEGER NOT NULL, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS activity (at INTEGER NOT NULL, what TEXT NOT NULL);
`);

export const kv = {
  get(key: string): string | undefined { return (db.prepare("SELECT value FROM kv WHERE key = ?").get(key) as { value: string } | undefined)?.value; },
  set(key: string, value: string) { db.prepare("INSERT INTO kv VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value").run(key, value); },
};

/** First start only: fill the catalog from the sample file. */
if (!kv.get("seeded")) {
  const sample = JSON.parse(readFileSync(new URL("../src/data/properties.json", import.meta.url), "utf8")) as Property[];
  const add = db.prepare("INSERT OR IGNORE INTO properties VALUES (?, ?, ?, ?)");
  sample.forEach((p, i) => add.run(p.id, p.slug, sample.length - i, JSON.stringify({ ...p, published: true })));
  kv.set("seeded", "1");
}

export const properties = {
  all(): AdminProperty[] {
    return (db.prepare("SELECT body FROM properties ORDER BY position DESC, rowid DESC").all() as { body: string }[]).map((r) => JSON.parse(r.body));
  },
  get(id: string): AdminProperty | undefined {
    const row = db.prepare("SELECT body FROM properties WHERE id = ?").get(id) as { body: string } | undefined;
    return row && JSON.parse(row.body);
  },
  published(): Property[] {
    return this.all().filter((p) => p.published).map(({ published: _, ...p }) => p);
  },
  slugFree(slug: string): boolean { return !db.prepare("SELECT 1 FROM properties WHERE slug = ?").get(slug); },
  save(p: AdminProperty) {
    db.prepare("INSERT INTO properties VALUES (?, ?, (SELECT COALESCE(MAX(position), 0) + 1 FROM properties), ?) ON CONFLICT (id) DO UPDATE SET body = excluded.body").run(p.id, p.slug, JSON.stringify(p));
  },
  remove(id: string) { db.prepare("DELETE FROM properties WHERE id = ?").run(id); },
};

export const DEFAULT_SETTINGS: Settings = {
  whatsapp: "994500000000", phoneDisplay: "+994 50 000 00 00", email: "hello@example.com", address: "Baku, Azerbaijan", hours: "Every day, 09:00 to 21:00",
  instagram: { handle: "@yourbrand", url: "https://www.instagram.com/" }, tiktok: { handle: "@yourbrand", url: "https://www.tiktok.com/" },
};
export const settings = {
  get(): Settings { const v = kv.get("settings"); return v ? JSON.parse(v) : DEFAULT_SETTINGS; },
  set(s: Settings) { kv.set("settings", JSON.stringify(s)); },
};

export function log(what: string) {
  db.prepare("INSERT INTO activity VALUES (?, ?)").run(Date.now(), what);
  db.exec("DELETE FROM activity WHERE rowid <= (SELECT MAX(rowid) - 500 FROM activity)");
}
