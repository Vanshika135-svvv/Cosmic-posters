import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent, WheelEvent } from "react";
import type { PosterItem } from "../types/poster";

interface Props {
  poster: PosterItem | null;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;

const STAR_DOTS: Array<{
  left: string;
  top: string;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
}> = Array.from({ length: 44 }, (_, i) => {
  const seed = (i * 97 + 13) % 100;
  return {
    left: `${(i * 23 + seed * 0.37) % 100}%`,
    top: `${(i * 41 + seed * 0.61) % 100}%`,
    size: i % 7 === 0 ? 2.5 : i % 3 === 0 ? 1.8 : 1.2,
    opacity: 0.16 + ((i * 19) % 35) / 100,
    duration: 14 + (i % 9) * 3,
    delay: -((i * 2.7) % 12),
    driftX: (i % 2 === 0 ? 1 : -1) * (8 + (i % 14)),
    driftY: (i % 3 === 0 ? -1 : 1) * (6 + (i % 12)),
  };
});

function SubtleStarBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <style>{`
        @keyframes posterStarDrift {
          0%, 100% {
            transform: translate3d(0px, 0px, 0);
            opacity: var(--star-opacity);
          }
          50% {
            transform: translate3d(var(--drift-x), var(--drift-y), 0);
            opacity: calc(var(--star-opacity) * 0.35);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .poster-star-dot {
            animation: none !important;
          }
        }
      `}</style>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.25)_0%,rgba(3,4,10,0.72)_100%)]" />
      {STAR_DOTS.map((dot, idx) => (
        <span
          key={idx}
          className="poster-star-dot absolute rounded-full bg-zinc-100"
          style={
            {
              left: dot.left,
              top: dot.top,
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              "--star-opacity": dot.opacity,
              "--drift-x": `${dot.driftX}px`,
              "--drift-y": `${dot.driftY}px`,
              animation: `posterStarDrift ${dot.duration}s ease-in-out ${dot.delay}s infinite`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function PosterInspectorModal({ poster, total, onClose, onPrev, onNext }: Props) {
  const [previewFallback, setPreviewFallback] = useState(false);
  const [zoomFallback, setZoomFallback] = useState(false);
  const [fullLoaded, setFullLoaded] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!poster) return;
    setPreviewFallback(false);
    setZoomFallback(false);
    setFullLoaded(false);
    setLightboxOpen(false);
    resetZoom();
  }, [poster?.id, resetZoom]);

  useEffect(() => {
    setFullLoaded(false);
  }, [poster?.id, lightboxOpen]);

  const clampZoom = (next: number) => {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(next.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1) setPan({ x: 0, y: 0 });
  };

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? ZOOM_STEP * 0.6 : -ZOOM_STEP * 0.6;
    clampZoom(zoom + delta);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || zoom <= 1) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
    const maxOffset = (zoom - 1) * 240;
    setPan({
      x: Math.min(maxOffset, Math.max(-maxOffset, dragRef.current.originX + dx)),
      y: Math.min(maxOffset, Math.max(-maxOffset, dragRef.current.originY + dy)),
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleStageClick = () => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (!lightboxOpen) {
      setLightboxOpen(true);
      setZoom(2);
    } else if (zoom > 1) {
      resetZoom();
    } else {
      setZoom(2);
    }
  };

  if (!poster) return null;

  const catalogNumber = String(poster.id).padStart(2, "0");
  const previewSrc = previewFallback ? poster.fullUrl : poster.thumbUrl;
  const zoomSrc = zoomFallback ? poster.thumbUrl : poster.fullUrl;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#03040a]/65 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <SubtleStarBackdrop />

        <div
          className="relative z-10 grid max-h-[92vh] w-full max-w-4xl gap-5 overflow-y-auto rounded-2xl border border-white/12 bg-[#09090b]/88 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-xl md:grid-cols-[auto_minmax(260px,1fr)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-2">
            <div className="group relative inline-flex overflow-hidden rounded-lg border border-white/15 bg-[#050507] p-1 shadow-[0_14px_44px_rgba(0,0,0,0.7)]">
              <img
                key={`preview-${poster.id}`}
                src={previewSrc}
                alt={poster.title}
                decoding="async"
                onClick={() => setLightboxOpen(true)}
                onError={() => {
                  if (!previewFallback) setPreviewFallback(true);
                }}
                className="max-h-[70vh] w-auto cursor-zoom-in rounded-sm object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute right-2.5 bottom-2.5 rounded-full border border-white/15 bg-[#09090b]/85 px-2.5 py-1 text-[10px] font-medium tracking-wide text-zinc-100 backdrop-blur-md transition hover:border-white/35 hover:bg-zinc-900"
              >
                Zoom
              </button>
            </div>

            <div className="flex w-full items-center justify-between px-0.5 text-[11px] text-zinc-500">
              <span>Click print to zoom</span>
              {(previewFallback || zoomFallback) && (
                <span className="text-amber-300/85">Preview fallback</span>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 border-t border-white/10 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-[0.18em] text-zinc-400 uppercase">
                  No. {catalogNumber} / {String(total).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-white/15 px-3 py-1 text-[11px] text-zinc-300 transition hover:border-white/35 hover:text-white"
                >
                  Close · Esc
                </button>
              </div>

              <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">{poster.title}</h2>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/2 p-3 text-[11px]">
                <div>
                  <p className="text-zinc-500 uppercase">Year</p>
                  <p className="mt-0.5 font-mono text-zinc-200">{poster.year}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase">Medium</p>
                  <p className="mt-0.5 text-zinc-200">{poster.medium}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase">Format</p>
                  <p className="mt-0.5 font-mono text-zinc-200">{poster.dimensions}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-zinc-300">{poster.summary}</p>

              {poster.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {poster.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onPrev}
                className="rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/35 hover:bg-white/5"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={onNext}
                className="rounded-full bg-zinc-100 px-5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-white"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-60 flex flex-col bg-[#030305]/85 backdrop-blur-md"
          onClick={() => {
            resetZoom();
            setLightboxOpen(false);
          }}
        >
          <SubtleStarBackdrop />

          <div
            className="relative z-10 flex items-center justify-between border-b border-white/10 bg-[#09090b]/75 px-5 py-3 backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-zinc-400">#{catalogNumber}</span>
              <span className="text-sm font-medium text-zinc-100">{poster.title}</span>
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => clampZoom(zoom - ZOOM_STEP)}
                disabled={zoom <= MIN_ZOOM}
                className="rounded-full px-3 py-1 text-xs text-zinc-200 transition hover:bg-white/10 disabled:opacity-35"
              >
                −
              </button>
              <button
                type="button"
                onClick={resetZoom}
                className="rounded-full px-2.5 py-1 font-mono text-xs text-zinc-100 hover:bg-white/10"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => clampZoom(zoom + ZOOM_STEP)}
                disabled={zoom >= MAX_ZOOM}
                className="rounded-full px-3 py-1 text-xs text-zinc-200 transition hover:bg-white/10 disabled:opacity-35"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                resetZoom();
                setLightboxOpen(false);
              }}
              className="rounded-full border border-white/15 bg-zinc-100 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-white"
            >
              Exit Zoom
            </button>
          </div>

          <div
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={(e) => {
              e.stopPropagation();
              handleStageClick();
            }}
            className={`relative z-10 flex flex-1 items-center justify-center overflow-hidden p-5 select-none ${
              zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
            }`}
          >
            {/* Instant thumbnail backdrop underneath while fullUrl loads */}
            {!fullLoaded && (
              <img
                src={poster.thumbUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: "center center",
                }}
                className="pointer-events-none absolute max-h-[84vh] w-auto rounded-sm border border-white/15 object-contain opacity-90 blur-[1px]"
              />
            )}

            <img
              key={`zoom-${poster.id}`}
              src={zoomSrc}
              alt={poster.title}
              draggable={false}
              decoding="async"
              onLoad={() => setFullLoaded(true)}
              onError={() => {
                setZoomFallback(true);
                setFullLoaded(true);
              }}
              style={{
                opacity: fullLoaded ? 1 : 0,
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="relative max-h-[84vh] w-auto rounded-sm border border-white/15 object-contain shadow-[0_24px_90px_rgba(0,0,0,0.85)] transition-opacity duration-200"
            />
          </div>
        </div>
      )}
    </>
  );
}