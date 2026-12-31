import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import sharp from "sharp";
import { totpAt } from "./auth.ts";

const PORT = 34567, BASE = `http://127.0.0.1:${PORT}`;
const data = mkdtempSync(join(tmpdir(), "homes-"));
const child = spawn("node", ["server/index.ts"], { env: { ...process.env, LOCAL: "1", PORT: String(PORT), DATA_DIR: data, SITE_URL: "https://real.example" } });
let out = "", cookie = "", secret = "";
child.stdout.on("data", (d) => (out += d));
child.stderr.on("data", (d) => (out += d));
before(async () => { for (let i = 0; i < 100 && !out.includes("Listening"); i++) await new Promise((r) => setTimeout(r, 100)); assert.match(out, /Listening/); });
after(() => child.kill());

const req = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
  fetch(BASE + path, { method, headers: { origin: BASE, cookie, ...(body && !(body instanceof FormData) ? { "content-type": "application/json" } : {}), ...headers }, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
const code = (offset = 0) => totpAt(secret, Math.floor(Date.now() / 30_000) + offset);
const PASSWORD = "correct horse battery";

test("nothing in the admin API answers without signing in", async () => {
  for (const [m, p] of [["GET", "/properties"], ["POST", "/properties"], ["PUT", "/properties/p-01"], ["DELETE", "/properties/p-01"], ["POST", "/photos"], ["GET", "/settings"], ["PUT", "/settings"], ["GET", "/activity"], ["POST", "/password"], ["POST", "/logout"]])
    assert.equal((await req(m, `/api/admin${p}`, m === "GET" ? undefined : {})).status, 401, `${m} ${p}`);
});

test("setup needs the code from the server log, a long password and the phone", async () => {
  const setup = out.match(/CODE: (\S+)/)![1];
  assert.equal((await req("POST", "/api/admin/setup", { code: "WRONG", email: "a@b.az", password: PASSWORD })).status, 401);
  assert.equal((await req("POST", "/api/admin/setup", { code: setup, email: "a@b.az", password: "short" })).status, 400);
  secret = (await (await req("POST", "/api/admin/setup", { code: setup, email: "A@b.az", password: PASSWORD })).json()).secret;
  assert.equal((await req("POST", "/api/admin/login", { email: "a@b.az", password: PASSWORD, totp: code() })).status, 409);
  assert.equal((await req("POST", "/api/admin/setup/confirm", { code: setup, totp: "000000" })).status, 401);
  const ok = await req("POST", "/api/admin/setup/confirm", { code: setup, totp: code(-1) });
  assert.equal(ok.status, 200);
  const set = ok.headers.get("set-cookie")!;
  assert.match(set, /HttpOnly/); assert.match(set, /SameSite=Strict/);
  cookie = set.split(";")[0];
  assert.equal((await req("POST", "/api/admin/setup", { code: setup, email: "x@y.az", password: PASSWORD })).status, 409);
});

test("requests from another site are refused", async () => {
  assert.equal((await req("DELETE", "/api/admin/properties/p-01", undefined, { origin: "https://evil.example" })).status, 403);
  assert.equal((await fetch(`${BASE}/api/admin/properties/p-01`, { method: "DELETE", headers: { cookie } })).status, 403);
});

test("a home can be added with a photo, hidden, and removed with its files", async () => {
  const png = await sharp({ create: { width: 1500, height: 900, channels: 3, background: "#5b1226" } }).withExif({ IFD0: { Copyright: "secret-place" } }).jpeg().toBuffer();
  const form = new FormData(); form.set("file", new File([new Uint8Array(png)], "../../x.jpg"));
  const photo = await (await req("POST", "/api/admin/photos", form)).json();
  assert.match(photo.id, /^u-[a-f0-9]{24}$/);
  const image = await fetch(`${BASE}/photos/${photo.id}-540.webp`);
  assert.equal(image.headers.get("content-type"), "image/webp");
  assert.equal(Buffer.from(await image.arrayBuffer()).includes("secret-place"), false);
  const bad = new FormData(); bad.set("file", new File(["<svg onload=alert(1)>"], "x.png"));
  assert.equal((await req("POST", "/api/admin/photos", bad)).status, 415);

  const [sample] = await (await req("GET", "/api/admin/properties")).json();
  const draft = { ...sample, title: "Dəniz <b>Evi</b></script><script>alert(1)</script>", photos: [{ id: photo.id, alt: "" }], price: 900 };
  assert.equal((await req("POST", "/api/admin/properties", { ...draft, photos: [{ id: "../../etc/passwd" }] })).status, 422);
  const made = await (await req("POST", "/api/admin/properties", draft)).json();
  assert.match(made.slug, /^deniz-b-evi/); assert.equal("price" in made, false);
  const html = await (await fetch(`${BASE}/properties/${made.slug}`)).text();
  assert.equal(html.includes("<script>alert(1)"), false);
  assert.ok(html.includes(`https://real.example/photos/${photo.id}-1080.webp`));

  await req("PUT", `/api/admin/properties/${made.id}`, { ...made, published: false });
  assert.equal((await fetch(`${BASE}/properties/${made.slug}`)).status, 404);
  assert.equal((await (await fetch(BASE)).text()).includes(made.slug), false);
  await req("DELETE", `/api/admin/properties/${made.id}`);
  assert.equal(readdirSync(join(data, "photos")).length, 0);
});

test("settings reach the public pages", async () => {
  const s = await (await req("GET", "/api/admin/settings")).json();
  assert.equal((await req("PUT", "/api/admin/settings", { ...s, whatsapp: "050 123" })).status, 422);
  assert.equal((await req("PUT", "/api/admin/settings", { ...s, whatsapp: "+994 50 111 22 33", instagram: { handle: "javascript:alert(1)" } })).status, 422);
  assert.equal((await req("PUT", "/api/admin/settings", { ...s, whatsapp: "+994 50 111 22 33" })).status, 200);
  assert.ok((await (await fetch(`${BASE}/contact`)).text()).includes("994501112233"));
});

test("sign-out ends the session, a code works once, guessing gets blocked", async () => {
  await req("POST", "/api/admin/logout", {});
  assert.equal((await req("GET", "/api/admin/properties")).status, 401);
  const totp = code(), login = () => req("POST", "/api/admin/login", { email: "a@b.az", password: PASSWORD, totp });
  assert.equal((await login()).status, 200);
  assert.equal((await login()).status, 401);
  let last = 0;
  for (let i = 0; i < 12; i++) last = (await req("POST", "/api/admin/login", { email: "a@b.az", password: "nope", totp: "123456" })).status;
  assert.equal(last, 429);
});

test("files outside the public folders stay private", async () => {
  for (const p of ["/photos/../homes.db", "/photos/..%2fhomes.db", "/photos/%2e%2e/homes.db", "/homes.db", "/assets/../../package.json"])
    assert.equal((await (await fetch(BASE + p)).text()).includes("SQLite format"), false, p);
});
