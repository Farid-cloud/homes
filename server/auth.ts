import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt) as (p: string, s: Buffer, n: number, o: object) => Promise<Buffer>;
const COST = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

export const token = () => randomBytes(32).toString("base64url");
export const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");
export function same(a: string, b: string): boolean {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(password.normalize("NFKC"), salt, 32, COST)).toString("base64")}`;
}
export async function checkHash(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":").map((s) => Buffer.from(s, "base64"));
  return timingSafeEqual(await derive(password.normalize("NFKC"), salt, 32, COST), hash);
}

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function totpSecret(): string {
  return [...randomBytes(32)].map((b) => B32[b & 31]).join("");
}
function totpAt(secret: string, step: number): string {
  let bits = "";
  for (const c of secret) bits += B32.indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
/** Returns the time step that matched, so the same code can't be used twice. */
export function checkTotp(secret: string, code: unknown, lastStep: number, now = Date.now()): number | null {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return null;
  const step = Math.floor(now / 30_000);
  for (const s of [step, step - 1, step + 1]) if (s > lastStep && same(totpAt(secret, s), code)) return s;
  return null;
}
export { totpAt };

/** Blocks guessing: after `max` failures in the window, that key has to wait. */
export class Limiter {
  private hits = new Map<string, { n: number; until: number }>();
  private max: number;
  private windowMs: number;
  constructor(max: number, windowMs: number) { this.max = max; this.windowMs = windowMs; }
  blocked(key: string): boolean {
    const h = this.hits.get(key);
    if (h && h.until < Date.now()) this.hits.delete(key);
    return (this.hits.get(key)?.n ?? 0) >= this.max;
  }
  fail(key: string) {
    if (this.hits.size > 10_000) for (const [k, h] of this.hits) if (h.until < Date.now()) this.hits.delete(k);
    this.hits.set(key, { n: (this.hits.get(key)?.n ?? 0) + 1, until: Date.now() + this.windowMs });
  }
  clear(key: string) { this.hits.delete(key); }
}
