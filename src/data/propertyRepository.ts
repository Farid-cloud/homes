import type { Property } from "../types/property";

/** What the public site needs. The UI only ever talks to this interface. */
export interface PropertyRepository {
  list(): Promise<Property[]>;
}

/**
 * What an admin panel will need. Implement it against your backend; the public pages
 * do not change, because they only read through PropertyRepository.
 */
export interface AdminPropertyRepository extends PropertyRepository {
  save(property: Property): Promise<Property>;
  remove(id: string): Promise<void>;
  setAvailability(id: string, availability: Property["availability"]): Promise<void>;
  setFeatured(id: string, featured: boolean): Promise<void>;
}

/** Today's source: a JSON file. Swap this one export for an API client later. */
const jsonRepository: PropertyRepository = {
  async list() {
    const { default: data } = await import("./properties.json");
    return data as Property[];
  },
};

export const propertyRepository: PropertyRepository = jsonRepository;
