/** The preview copy ships one size to keep it small; the live site ships both. */
export const PHOTO_WIDTHS: readonly number[] = import.meta.env.MODE === "preview" ? [1080] : [540, 1080];
/** The one place that knows where photos are stored. Point it at a CDN when you have one. */
export const photoUrl = (id: string, width: number) => (id.startsWith("data:") ? id : `${import.meta.env.BASE_URL}photos/${id}-${width}.webp`);
export const assetUrl = (name: string) => `${import.meta.env.BASE_URL}photos/${name}`;
