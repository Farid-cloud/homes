import { photoUrl, PHOTO_WIDTHS } from "../lib/images";
import type { Photo } from "../types/property";

interface Props { photo: Photo; sizes: string; eager?: boolean }

export function PhotoImg({ photo, sizes, eager }: Props) {
  return (
    <img
      src={photoUrl(photo.id, 1080)}
      srcSet={photo.id.startsWith("data:") ? undefined : PHOTO_WIDTHS.map((w) => `${photoUrl(photo.id, w)} ${w}w`).join(", ")}
      sizes={sizes}
      width={1080}
      height={720}
      alt={photo.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
