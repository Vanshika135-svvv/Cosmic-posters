import { useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { POSTERS } from "./data/posters";
import type { PosterItem } from "./types/poster";
import { useInputOrbit } from "./hooks/useInputOrbit";
import { useDeviceOrientation } from "./hooks/useDeviceOrientation";
import { Starfield } from "./components/Starfield";
import { EclipseCore } from "./components/EclipseCore";
import { PosterOrbit } from "./components/PosterOrbit";
import { PosterInspectorModal } from "./components/PosterInspectorModal";
import { HudOverlay } from "./components/HudOverlay";

export default function App() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [gridMode, setGridMode] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  const orbit = useInputOrbit();
  const sensor = useDeviceOrientation();

  const filteredPosters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return POSTERS;
    return POSTERS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.medium.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query]);

  const activeList = useMemo(
    () => (filteredPosters.length > 0 ? filteredPosters : POSTERS),
    [filteredPosters],
  );

  const selectedPoster = useMemo<PosterItem | null>(
    () => POSTERS.find((p) => p.id === selectedId) ?? null,
    [selectedId],
  );

  const handleSelectByOffset = useCallback(
    (offset: number) => {
      if (!selectedPoster) return;
      const currentIdx = activeList.findIndex((p) => p.id === selectedPoster.id);
      const baseIdx = currentIdx >= 0 ? currentIdx : selectedPoster.index;
      const wrapped = (baseIdx + offset + activeList.length) % activeList.length;
      setSelectedId(activeList[wrapped].id);
    },
    [activeList, selectedPoster],
  );

  useEffect(() => {
    if (!selectedPoster) return;
    const currentIdx = activeList.findIndex((p) => p.id === selectedPoster.id);
    if (currentIdx < 0) return;
    const neighbors = [
      activeList[(currentIdx + 1) % activeList.length],
      activeList[(currentIdx - 1 + activeList.length) % activeList.length],
    ];
    for (const item of neighbors) {
      const img = new Image();
      img.decoding = "async";
      img.src = item.thumbUrl;
    }
  }, [activeList, selectedPoster]);

  const handleToggleGrid = useCallback(() => {
    setSelectedId(null);
    setGridMode((prev) => {
      const next = !prev;
      if (!next) {
        setWebglError(false);
        setCanvasKey((k) => k + 1);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
        return;
      }
      if (!selectedPoster) return;
      if (e.key === "ArrowRight") handleSelectByOffset(1);
      if (e.key === "ArrowLeft") handleSelectByOffset(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPoster, handleSelectByOffset]);

  const showOrbitCanvas = !gridMode && !webglError;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#03040a] text-zinc-100 select-none">
      {showOrbitCanvas ? (
        <div
          className="h-full w-full touch-none"
          onWheel={orbit.onWheel}
          onPointerDown={orbit.onPointerDown}
          onPointerMove={orbit.onPointerMove}
          onPointerUp={orbit.onPointerUp}
          onPointerCancel={orbit.onPointerUp}
        >
          <Canvas
            key={canvasKey}
            dpr={[1, 1.5]}
            camera={{ position: [0, 2.2, 14], fov: 45, near: 0.1, far: 220 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (ev: Event) => {
                ev.preventDefault();
                setWebglError(true);
              };
              canvas.addEventListener("webglcontextlost", onLost, false);
            }}
          >
            <color attach="background" args={["#03040a"]} />
            <ambientLight intensity={0.75} />
            <pointLight position={[0, 0, 0]} intensity={3.2} color="#67e8f9" />
            <directionalLight position={[8, 10, 8]} intensity={1.1} color="#c084fc" />

            <Starfield orbitRef={orbit.stateRef} />
            <EclipseCore orbitRef={orbit.stateRef} />
            <PosterOrbit
              posters={filteredPosters}
              orbitRef={orbit.stateRef}
              sensorRef={sensor.tiltRef}
              wasDraggingRef={orbit.wasDraggingRef}
              onSelectPoster={(poster) => setSelectedId(poster.id)}
            />
          </Canvas>
        </div>
      ) : (
        <section className="h-full overflow-y-auto px-5 pt-24 pb-28 sm:px-8">
          {webglError && !gridMode && (
            <div className="mx-auto mb-5 flex max-w-7xl items-center justify-between rounded-xl border border-white/12 bg-[#09090b]/90 px-4 py-2.5 text-xs text-zinc-300">
              <span>3D WebGL context was lost. Showing monograph grid fallback.</span>
              <button
                type="button"
                onClick={() => {
                  setWebglError(false);
                  setCanvasKey((k) => k + 1);
                }}
                className="rounded-full bg-zinc-100 px-3 py-1 font-medium text-zinc-950 transition hover:bg-white"
              >
                Retry 3D Orbit
              </button>
            </div>
          )}

          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filteredPosters.map((poster, idx) => (
              <button
                key={poster.id}
                type="button"
                onClick={() => setSelectedId(poster.id)}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#09090b]/85 p-2.5 text-left shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition duration-300 hover:-translate-y-1 hover:border-white/30"
              >
                <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg border border-white/10 bg-[#050507]">
                  <img
                    src={poster.thumbUrl}
                    alt={poster.title}
                    loading={idx < 10 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-2 left-2 rounded-md border border-white/15 bg-[#09090b]/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
                    {String(poster.id).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-2 px-0.5">
                  <p className="truncate text-xs font-medium text-zinc-100">{poster.title}</p>
                  <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                    {poster.year}
                  </span>
                </div>
                <p className="mt-0.5 truncate px-0.5 text-[11px] text-zinc-400">{poster.medium}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <HudOverlay
        totalCount={POSTERS.length}
        visibleCount={filteredPosters.length}
        activeIndex={selectedPoster?.index ?? 0}
        query={query}
        onQueryChange={setQuery}
        gridMode={gridMode}
        onToggleGrid={handleToggleGrid}
        sensorEnabled={sensor.enabled}
        sensorError={sensor.error}
        onEnableSensor={sensor.requestSensor}
        onResetOrbit={orbit.resetOrbit}
      />

      <PosterInspectorModal
        poster={selectedPoster}
        total={POSTERS.length}
        onClose={() => setSelectedId(null)}
        onPrev={() => handleSelectByOffset(-1)}
        onNext={() => handleSelectByOffset(1)}
      />
    </main>
  );
}