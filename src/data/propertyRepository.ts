import type { Property, Settings } from "../types/property";

/** What the public site needs. The UI only ever talks to this interface. */
export interface PropertyRepository {
  list(): Promise<Property[]>;
}

export const isDemo = import.meta.env.MODE === "preview";

/** The server puts the listings and contact details inside every page it sends. */
const boot: { properties: Property[]; settings: Settings } | null = JSON.parse(document.getElementById("boot")?.textContent ?? "null");
export const bootSettings = boot?.settings;

export const propertyRepository: PropertyRepository = {
  async list() {
    if (boot) return boot.properties;
    if (isDemo) return (await (await import("../admin/demoApi")).demoHomes()).filter((p) => p.published);
    const { default: sample } = await import("./properties.json"); // `npm run dev` without the server
    return sample as Property[];
  },
};
