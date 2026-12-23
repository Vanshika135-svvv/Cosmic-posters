import { useEffect, useState } from "react";
import type { PosterItem } from "../types/poster";

interface Props {
  poster: PosterItem | null;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PosterInspectorModal({ poster, total, onClose, onPrev, onNext }: Props) {
  const [imgSrc, setImgSrc] = useState<string>("");
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    if (!poster) return;
    setImgSrc(poster.fullUrl);
    setUsedFallback(false);
  }, [poster]);

  if (!poster) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="grid max-h-[90vh] w-full max-w-4xl gap-6 overflow-y-auto rounded-2xl border border-cyan-400/25 bg-slate-950/95 p-6 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center justify-center rounded-xl bg-black/60 p-3">
          <img
            src={imgSrc || poster.fullUrl}
            alt={poster.title}
            onError={() => {
              if (!usedFallback) {
                setUsedFallback(true);
                setImgSrc(poster.thumbUrl);
              }
            }}
            className="max-h-[70vh] w-auto rounded-lg object-contain"
          />
          {usedFallback && (
            <p className="mt-2 text-[11px] text-cyan-300/80">
              Showing thumbnail preview (add full/{poster.slug}.webp for hi-res)
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-widest text-cyan-300 uppercase">
                {String(poster.id).padStart(2, "0")} / {total}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400"
              >
                Close (Esc)
              </button>
            </div>
            <h2 className="text-2xl font-semibold text-white">{poster.title}</h2>
            <p className="text-xs text-slate-400">
              {poster.year} · {poster.medium} · {poster.dimensions}
            </p>
            <p className="text-sm leading-relaxed text-slate-200">{poster.summary}</p>
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onPrev}
              className="rounded-lg border border-white/15 px-4 py-2 text-xs text-slate-200 hover:border-cyan-400"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={onNext}
              className="rounded-lg bg-linear-to-r from-cyan-500 to-purple-600 px-4 py-2 text-xs font-medium text-white"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}