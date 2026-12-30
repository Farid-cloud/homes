import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import type { Photo } from "../types/property";
import { PhotoImg } from "./PhotoImg";

interface Props {
  photos: Photo[];
  sizes: string;
  start?: number;
  eager?: boolean;
  /** Wraps each photo, e.g. in a link or a button */
  wrap?: (img: ReactNode, index: number) => ReactNode;
}

/** A native side-scroller: swipe on a phone, buttons or arrow keys elsewhere. */
export function PhotoStrip({ photos, sizes, start = 0, eager, wrap }: Props) {
  const track = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(start);
  const placed = useRef(false);

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(photos.length - 1, to));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="strip" onKeyDown={(e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    }}>
      <div
        className="strip-track"
        ref={(el) => {
          track.current = el;
          if (el && !placed.current) { placed.current = true; el.scrollLeft = start * el.clientWidth; }
        }}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((photo, i) => {
          const img = <PhotoImg photo={photo} sizes={sizes} eager={eager && i === start} />;
          return <div className="strip-item" key={photo.id}>{wrap ? wrap(img, i) : img}</div>;
        })}
      </div>
      <button className="strip-btn strip-prev" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous photo"><ChevronLeft size={20} aria-hidden /></button>
      <button className="strip-btn strip-next" onClick={() => go(index + 1)} disabled={index === photos.length - 1} aria-label="Next photo"><ChevronRight size={20} aria-hidden /></button>
      <span className="strip-count"><span className="sr">Photo </span>{index + 1}<span aria-hidden> / </span><span className="sr"> of </span>{photos.length}</span>
    </div>
  );
}
