import { site } from "../config/site";
import { checkProperty, checkSettings, slugify } from "../shared/validate";
import type { AdminProperty, Settings } from "../types/property";
import { ApiError, type Activity, type AdminApi } from "./api";

/** The preview copy: the same rules as the server, but everything stays in this browser tab. */
let homes: AdminProperty[] | null = null;
const activity: Activity[] = [{ at: Date.now() - 86_400_000, what: "Admin hesabı yaradıldı" }];
const note = (what: string) => activity.unshift({ at: Date.now(), what });
const all = async () => (homes ??= (await import("../data/properties.json")).default.map((p) => ({ ...p, published: true }) as AdminProperty));

export const demoHomes = all;

export const demoApi: AdminApi = {
  session: async () => ({ state: "ready", email: "nümunə rejimi" }),
  setup: async () => ({ secret: "", uri: "" }),
  confirmSetup: async () => {},
  login: async () => {},
  logout: async () => {},
  list: async () => [...(await all())],
  async save({ id, ...input }) {
    const list = await all();
    const checked = checkProperty(input, true);
    if (!checked.ok) throw new ApiError("Bəzi sahələri düzəltmək lazımdır", 422, checked.errors);
    const old = list.find((p) => p.id === id);
    const stem = slugify(checked.value.title);
    let slug = old?.slug ?? stem;
    for (let n = 2; !old && list.some((p) => p.slug === slug); n++) slug = `${stem}-${n}`;
    const p: AdminProperty = { id: old?.id ?? `demo-${Date.now()}`, slug, listedOn: old?.listedOn ?? new Date().toISOString().slice(0, 10), ...checked.value };
    homes = old ? list.map((x) => (x.id === p.id ? p : x)) : [p, ...list];
    note(`${old ? "Dəyişdirildi" : "Yeni ev"}: ${p.title}`);
    return p;
  },
  async remove(id) {
    const list = await all();
    note(`Silindi: ${list.find((p) => p.id === id)?.title}`);
    homes = list.filter((p) => p.id !== id);
  },
  async upload(file) {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
    if (!image) throw new ApiError("Bu fayl açılmadı. JPG, PNG və ya WebP seçin.", 415);
    const canvas = Object.assign(document.createElement("canvas"), { width: 1080, height: 720 });
    const k = Math.max(1080 / image.width, 720 / image.height);
    canvas.getContext("2d")!.drawImage(image, (1080 - image.width * k) / 2, (720 - image.height * k) / 2, image.width * k, image.height * k);
    return { id: canvas.toDataURL("image/jpeg", 0.8), alt: "" };
  },
  settings: async () => { const { whatsapp, phoneDisplay, email, address, hours, instagram, tiktok } = site; return { whatsapp, phoneDisplay, email, address, hours, instagram, tiktok }; },
  async saveSettings(s: Settings) {
    const checked = checkSettings(s as unknown as Record<string, unknown>);
    if (!checked.ok) throw new ApiError("Bəzi sahələri düzəltmək lazımdır", 422, checked.errors);
    note("Əlaqə məlumatları dəyişdirildi");
    return checked.value;
  },
  changePassword: async () => { throw new ApiError("Nümunə rejimində parol yoxdur", 400); },
  activity: async () => [...activity],
};
