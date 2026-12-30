interface Props {
  totalCount: number;
  visibleCount: number;
  activeIndex: number;
  query: string;
  onQueryChange: (q: string) => void;
  gridMode: boolean;
  onToggleGrid: () => void;
  sensorEnabled: boolean;
  sensorError: string | null;
  onEnableSensor: () => void;
  onResetOrbit: () => void;
}

export function HudOverlay({
  totalCount,
  visibleCount,
  activeIndex,
  query,
  onQueryChange,
  gridMode,
  onToggleGrid,
  sensorEnabled,
  sensorError,
  onEnableSensor,
  onResetOrbit,
}: Props) {
  return (
    <>
      <header className="pointer-events-none fixed top-5 right-5 left-5 z-50 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/10 bg-[#09090b]/70 px-4 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <span className="text-xs font-medium tracking-[0.14em] text-zinc-100 uppercase">
            Eclipse Archive
          </span>
          <span className="h-3 w-px bg-white/15" aria-hidden="true" />
          <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
            {String(activeIndex + 1).padStart(2, "0")} / {visibleCount}
            <span className="ml-1 text-zinc-600">({totalCount})</span>
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-[#09090b]/70 p-1 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Filter archive…"
            aria-label="Filter posters"
            className="w-36 rounded-full border border-transparent bg-white/5 px-3.5 py-1.5 text-xs text-zinc-100 transition-colors placeholder:text-zinc-500 focus:border-white/20 focus:bg-white/10 focus:outline-none sm:w-44"
          />

          <button
            type="button"
            onClick={onEnableSensor}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide whitespace-nowrap transition-all ${
              sensorEnabled
                ? "border border-zinc-200/30 bg-zinc-100/15 text-zinc-100"
                : "border border-transparent text-zinc-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {sensorEnabled ? "Sensor On" : "Revolve"}
          </button>

          <button
            type="button"
            onClick={onResetOrbit}
            className="shrink-0 rounded-full border border-transparent px-3 py-1.5 text-[11px] font-medium tracking-wide whitespace-nowrap text-zinc-300 transition-all hover:bg-white/10 hover:text-white"
          >
            Reset
          </button>

          <span className="mx-0.5 h-4 w-px bg-white/10" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleGrid}
            className="shrink-0 rounded-full bg-zinc-100 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide whitespace-nowrap text-zinc-950 transition-all hover:bg-white active:scale-[0.98]"
          >
            {gridMode ? "Orbit View" : "Grid View"}
          </button>
        </div>
      </header>

      {sensorError && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-amber-400/25 bg-[#09090b]/90 px-4 py-1.5 text-[11px] tracking-wide text-amber-200/90 backdrop-blur-xl">
          {sensorError}
        </div>
      )}
    </>
  );
}