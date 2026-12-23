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
      <header className="pointer-events-none fixed top-4 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto rounded-full border border-cyan-400/25 bg-slate-950/75 px-4 py-2 backdrop-blur-md">
          <span className="bg-linear-to-r from-cyan-400 to-purple-500 bg-clip-text text-sm font-semibold text-transparent">
            Eclipse Poster Archive
          </span>
          <span className="ml-3 text-xs text-slate-400">
            {String(activeIndex + 1).padStart(2, "0")} / {visibleCount} (of {totalCount})
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Filter posters..."
            className="rounded-full border border-white/15 bg-slate-950/75 px-3.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onEnableSensor}
            className="rounded-full border border-cyan-400/30 bg-slate-950/75 px-3 py-1.5 text-xs text-cyan-200 hover:border-purple-400"
          >
            {sensorEnabled ? "Sensor On" : "Revolve Sensor"}
          </button>
          <button
            type="button"
            onClick={onResetOrbit}
            className="rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onToggleGrid}
            className="rounded-full bg-linear-to-r from-cyan-500 to-purple-600 px-3.5 py-1.5 text-xs font-medium text-white"
          >
            {gridMode ? "Orbit View" : "Grid View"}
          </button>
        </div>
      </header>

      {sensorError && (
        <div className="fixed bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-purple-400/40 bg-slate-950/90 px-4 py-1.5 text-xs text-purple-200">
          {sensorError}
        </div>
      )}
    </>
  );
}