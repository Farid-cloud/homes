import { Images, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "../types/property";
import { PhotoImg } from "./PhotoImg";
import { PhotoStrip } from "./PhotoStrip";

export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [openAt, setOpenAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (openAt !== null) dialog.current?.showModal();
  }, [openAt]);

  return (
    <section className="gallery" aria-label={`Photos of ${title}`}>
      <div className="gallery-grid">
        {photos.slice(0, 4).map((photo, i) => (
          <button key={photo.id} onClick={() => setOpenAt(i)} aria-label={`Open photo: ${photo.alt}`}>
            <PhotoImg photo={photo} sizes={i === 0 ? "(max-width: 1280px) 62vw, 800px" : "(max-width: 1280px) 34vw, 420px"} eager={i === 0} />
          </button>
        ))}
        <button className="btn btn-light gallery-all" onClick={() => setOpenAt(0)}><Images size={18} aria-hidden /> View {photos.length} photos</button>
      </div>
      <div className="gallery-strip">
        <PhotoStrip photos={photos} sizes="100vw" eager wrap={(img, i) => <button onClick={() => setOpenAt(i)} aria-label={`Open photo: ${photos[i].alt}`}>{img}</button>} />
      </div>
      <dialog ref={dialog} className="lightbox" aria-label={`Photos of ${title}`} onClose={() => setOpenAt(null)}>
        {openAt !== null && (
          <>
            <button className="lightbox-close" onClick={() => dialog.current?.close()} aria-label="Close photos"><X size={24} aria-hidden /></button>
            <PhotoStrip photos={photos} sizes="100vw" start={openAt} eager />
          </>
        )}
      </dialog>
    </section>
  );
}
