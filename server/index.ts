import { randomBytes } from "node:crypto";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { getConnInfo } from "@hono/node-server/conninfo";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { secureHeaders } from "hono/secure-headers";
import sharp from "sharp";
import { checkPassword, checkProperty, checkSettings, slugify } from "../src/shared/validate.ts";
import type { AdminProperty } from "../src/types/property.ts";
import { checkHash, checkTotp, hashPassword, Limiter, same, sha256, token, totpSecret } from "./auth.ts";
import { DATA, db, log, PHOTOS, properties, settings } from "./db.ts";
import { page, sitemap } from "./html.ts";

const SITE = (process.env.SITE_URL ?? "https://homes.158.180.62.157.sslip.io").replace(/\/$/, "");
const LOCAL = process.env.LOCAL === "1"; // plain http, for development only
const COOKIE = LOCAL ? "session" : "__Host-session";
const HOUR = 3_600_000;
const IDLE = 12 * HOUR, LONGEST = 7 * 24 * HOUR;

interface Admin { email: string; hash: string; totp: string; last_step: number; ready: number }
const getAdmin = () => db.prepare("SELECT * FROM admin WHERE id = 1").get() as Admin | undefined;

/** Until an admin exists, the server prints a one-time code to its log. Only someone with server access can read it. */
let setupCode: string | null = null;
if (!getAdmin()?.ready) {
  setupCode = randomBytes(10).toString("hex").toUpperCase().match(/.{5}/g)!.join("-");
  console.log(`\n  ADMIN SETUP CODE: ${setupCode}\n  Open ${SITE}/admin and enter it to create the admin account.\n`);
}

const byAddress = new Limiter(10, HOUR / 4);
const overall = new Limiter(60, HOUR / 4);
const address = (c: Context) => c.req.header("x-forwarded-for")?.split(",").at(-1)?.trim() || getConnInfo(c).remote.address || "?";
const tooMany = (c: Context) => byAddress.blocked(address(c)) || overall.blocked("all");
const failed = (c: Context) => { byAddress.fail(address(c)); overall.fail("all"); };

function startSession(c: Context) {
  const value = token(), now = Date.now();
  db.prepare("DELETE FROM sessions WHERE seen < ? OR created < ?").run(now - IDLE, now - LONGEST);
  db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(sha256(value), now, now);
  setCookie(c, COOKIE, value, { httpOnly: true, secure: !LOCAL, sameSite: "Strict", path: "/", maxAge: LONGEST / 1000 });
}
function signedIn(c: Context): boolean {
  const value = getCookie(c, COOKIE);
  if (!value) return false;
  const now = Date.now();
  return db.prepare("UPDATE sessions SET seen = ? WHERE hash = ? AND seen > ? AND created > ?").run(now, sha256(value), now - IDLE, now - LONGEST).changes === 1;
}

/** Removes uploaded files that no listing uses any more. */
function dropUnused(ids: string[]) {
  const used = new Set(properties.all().flatMap((p) => p.photos.map((f) => f.id)));
  for (const id of ids) if (/^u-[a-f0-9]{24}$/.test(id) && !used.has(id)) for (const w of [540, 1080]) rmSync(join(PHOTOS, `${id}-${w}.webp`), { force: true });
}
{
  const old = readdirSync(PHOTOS).filter((f) => statSync(join(PHOTOS, f)).mtimeMs < Date.now() - 24 * HOUR).map((f) => f.replace(/-\d+\.webp$/, ""));
  dropUnused([...new Set(old)]);
}

const app = new Hono();
app.use(secureHeaders({
  contentSecurityPolicy: {
    defaultSrc: ["'self'"], imgSrc: ["'self'", "data:", "blob:"], frameSrc: ["https://www.openstreetmap.org"], objectSrc: ["'none'"],
    baseUri: ["'none'"], formAction: ["'self'"], frameAncestors: ["'none'"],
  },
  referrerPolicy: "strict-origin-when-cross-origin",
  crossOriginEmbedderPolicy: false,
}));

const api = new Hono();
api.use(async (c, next) => {
  c.header("Cache-Control", "no-store");
  if (c.req.method !== "GET") {
    const origin = c.req.header("origin");
    let host = "";
    try { host = new URL(origin ?? "").host; } catch { /* no usable origin: refused below */ }
    if (!host || host !== c.req.header("host")) return c.json({ error: "Sorğu bu saytdan gəlməyib" }, 403);
  }
  await next();
});
api.use("*", async (c, next) => (c.req.path.endsWith("/photos") ? next() : bodyLimit({ maxSize: 200_000, onError: (e) => e.json({ error: "Məlumat çox böyükdür" }, 413) })(c, next)));
const body = async (c: Context): Promise<Record<string, unknown>> => {
  const v = await c.req.json().catch(() => null);
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
};
const WAIT = "Çox sayda uğursuz cəhd oldu. 15 dəqiqə sonra yenidən yoxlayın.";

api.get("/session", (c) => c.json(!getAdmin()?.ready ? { state: "setup" } : signedIn(c) ? { state: "ready", email: getAdmin()!.email } : { state: "login" }));

api.post("/setup", async (c) => {
  if (!setupCode) return c.json({ error: "Admin hesabı artıq var" }, 409);
  if (tooMany(c)) return c.json({ error: WAIT }, 429);
  const b = await body(c);
  if (typeof b.code !== "string" || !same(b.code.trim().toUpperCase(), setupCode)) { failed(c); return c.json({ error: "Quraşdırma kodu yanlışdır" }, 401); }
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return c.json({ error: "E-poçt ünvanını yoxlayın" }, 400);
  const weak = checkPassword(b.password);
  if (weak) return c.json({ error: weak }, 400);
  const secret = totpSecret();
  db.prepare("INSERT OR REPLACE INTO admin (id, email, hash, totp, last_step, ready) VALUES (1, ?, ?, ?, 0, 0)").run(email, await hashPassword(b.password as string), secret);
  return c.json({ secret, uri: `otpauth://totp/${encodeURIComponent(`Homes:${email}`)}?secret=${secret}&issuer=Homes` });
});

api.post("/setup/confirm", async (c) => {
  const admin = getAdmin(), b = await body(c);
  if (!setupCode || !admin) return c.json({ error: "Əvvəlcə hesabı yaradın" }, 409);
  if (tooMany(c)) return c.json({ error: WAIT }, 429);
  const step = typeof b.code === "string" && same(b.code.trim().toUpperCase(), setupCode) ? checkTotp(admin.totp, b.totp, 0) : null;
  if (step === null) { failed(c); return c.json({ error: "Kod uyğun gəlmədi. Telefondakı yeni kodu yazın." }, 401); }
  db.prepare("UPDATE admin SET ready = 1, last_step = ? WHERE id = 1").run(step);
  setupCode = null;
  startSession(c); log("Admin hesabı yaradıldı");
  return c.json({ ok: true });
});

const decoy = await hashPassword(token());
api.post("/login", async (c) => {
  if (tooMany(c)) return c.json({ error: WAIT }, 429);
  const admin = getAdmin(), b = await body(c);
  if (!admin?.ready) return c.json({ error: "Admin hesabı hələ yaradılmayıb" }, 409);
  const known = typeof b.email === "string" && same(b.email.trim().toLowerCase(), admin.email);
  const right = await checkHash(typeof b.password === "string" ? b.password.slice(0, 200) : "", known ? admin.hash : decoy);
  const step = known && right ? checkTotp(admin.totp, b.totp, admin.last_step) : null;
  // The update repeats the check, so two requests with one code can't both get in
  if (step === null || db.prepare("UPDATE admin SET last_step = ? WHERE id = 1 AND last_step < ?").run(step, step).changes !== 1) {
    failed(c); log(`Uğursuz giriş cəhdi (${address(c)})`);
    return c.json({ error: "E-poçt, parol və ya kod yanlışdır" }, 401);
  }
  byAddress.clear(address(c));
  startSession(c); log(`Giriş (${address(c)})`);
  return c.json({ ok: true });
});

api.use(async (c, next) => { if (!signedIn(c)) return c.json({ error: "Yenidən daxil olun" }, 401); await next(); });

api.post("/logout", (c) => {
  db.prepare("DELETE FROM sessions WHERE hash = ?").run(sha256(getCookie(c, COOKIE)!));
  deleteCookie(c, COOKIE, { path: "/", secure: !LOCAL });
  return c.json({ ok: true });
});
api.post("/password", async (c) => {
  if (tooMany(c)) return c.json({ error: WAIT }, 429);
  const b = await body(c);
  if (!(await checkHash(String(b.current ?? "").slice(0, 200), getAdmin()!.hash))) { failed(c); return c.json({ error: "Hazırkı parol yanlışdır" }, 400); }
  const weak = checkPassword(b.next);
  if (weak) return c.json({ error: weak }, 400);
  db.prepare("UPDATE admin SET hash = ? WHERE id = 1").run(await hashPassword(b.next as string));
  db.prepare("DELETE FROM sessions WHERE hash <> ?").run(sha256(getCookie(c, COOKIE)!));
  log("Parol dəyişdirildi");
  return c.json({ ok: true });
});
api.get("/activity", (c) => c.json(db.prepare("SELECT at, what FROM activity ORDER BY rowid DESC LIMIT 50").all()));

api.get("/properties", (c) => c.json(properties.all()));
api.post("/properties", async (c) => {
  const checked = checkProperty(await body(c));
  if (!checked.ok) return c.json({ error: "Bəzi sahələri düzəltmək lazımdır", errors: checked.errors }, 422);
  const stem = slugify(checked.value.title);
  let slug = stem;
  for (let n = 2; !properties.slugFree(slug); n++) slug = `${stem}-${n}`;
  const p: AdminProperty = { id: `p-${randomBytes(8).toString("hex")}`, slug, listedOn: new Date().toISOString().slice(0, 10), ...checked.value };
  properties.save(p); log(`Yeni ev: ${p.title}`);
  return c.json(p, 201);
});
api.put("/properties/:id", async (c) => {
  const old = properties.get(c.req.param("id"));
  if (!old) return c.json({ error: "Bu ev artıq silinib" }, 404);
  const checked = checkProperty(await body(c));
  if (!checked.ok) return c.json({ error: "Bəzi sahələri düzəltmək lazımdır", errors: checked.errors }, 422);
  const p: AdminProperty = { id: old.id, slug: old.slug, listedOn: old.listedOn, ...checked.value };
  properties.save(p); dropUnused(old.photos.map((f) => f.id)); log(`Dəyişdirildi: ${p.title}`);
  return c.json(p);
});
api.delete("/properties/:id", (c) => {
  const old = properties.get(c.req.param("id"));
  if (old) { properties.remove(old.id); dropUnused(old.photos.map((f) => f.id)); log(`Silindi: ${old.title}`); }
  return c.json({ ok: true });
});

api.post("/photos", bodyLimit({ maxSize: 20 * 1024 * 1024, onError: (c) => c.json({ error: "Şəkil 20 MB-dan böyükdür" }, 413) }), async (c) => {
  const file = (await c.req.parseBody()).file;
  if (!(file instanceof File)) return c.json({ error: "Şəkil seçilməyib" }, 400);
  const id = `u-${randomBytes(12).toString("hex")}`;
  try {
    // Re-encoding also strips the camera's location data and anything hidden in the file
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 }).rotate();
    if (!["jpeg", "png", "webp"].includes((await image.metadata()).format ?? "")) throw new Error("format");
    for (const w of [540, 1080]) await image.clone().resize(w, (w * 2) / 3, { fit: "cover" }).webp({ quality: 80 }).toFile(join(PHOTOS, `${id}-${w}.webp`));
  } catch {
    return c.json({ error: "Bu fayl açılmadı. JPG, PNG və ya WebP seçin." }, 415);
  }
  return c.json({ id, alt: "" }, 201);
});

api.get("/settings", (c) => c.json(settings.get()));
api.put("/settings", async (c) => {
  const checked = checkSettings(await body(c));
  if (!checked.ok) return c.json({ error: "Bəzi sahələri düzəltmək lazımdır", errors: checked.errors }, 422);
  settings.set(checked.value); log("Əlaqə məlumatları dəyişdirildi");
  return c.json(checked.value);
});
api.all("*", (c) => c.json({ error: "Tapılmadı" }, 404));
app.route("/api/admin", api);

const cache = (seconds: number) => async (c: Context, next: () => Promise<void>) => { await next(); if (c.res.status === 200) c.header("Cache-Control", `public, max-age=${seconds}${seconds > 1e6 ? ", immutable" : ""}`); };
app.use("/assets/*", cache(31_536_000), serveStatic({ root: "./dist" }));
app.use("/photos/*", cache(604_800), serveStatic({ root: DATA }), serveStatic({ root: "./dist" }));
app.get("/favicon.svg", serveStatic({ root: "./dist" }));
app.get("/health", (c) => c.text("ok"));
app.get("/robots.txt", (c) => c.text(/example\.com|sslip\.io/.test(SITE) ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nDisallow: /admin\nSitemap: ${SITE}/sitemap.xml\n`));
app.get("/sitemap.xml", (c) => c.body(sitemap(SITE, properties.published()), 200, { "Content-Type": "application/xml" }));
app.on("GET", ["/assets/*", "/photos/*"], (c) => c.text("Not found", 404));
app.get("*", (c) => {
  const { html, status } = page(c.req.path, SITE, properties.published(), settings.get());
  c.header("Cache-Control", "no-cache");
  return c.html(html, status);
});
app.onError((e, c) => { console.error(e); return c.json({ error: "Serverdə xəta baş verdi" }, 500); });

/** A copy of the database every night at 03:00 Baku time, two weeks kept. */
function backup() {
  const dir = join(DATA, "backups");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `homes-${new Date().toISOString().slice(0, 10)}.db`);
  rmSync(file, { force: true });
  db.prepare("VACUUM INTO ?").run(file);
  for (const f of readdirSync(dir).sort().slice(0, -14)) rmSync(join(dir, f));
}
(function schedule() {
  const next = new Date();
  next.setUTCHours(23, 0, 0, 0);
  if (next.getTime() <= Date.now()) next.setUTCDate(next.getUTCDate() + 1);
  setTimeout(() => { try { backup(); } catch (e) { console.error("Backup failed", e); } schedule(); }, next.getTime() - Date.now());
})();

const port = Number(process.env.PORT ?? 80);
serve({ fetch: app.fetch, port }, () => console.log(`Listening on ${port}`));
