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

  const selectedPoster = useMemo<PosterItem | null>(
    () => POSTERS.find((p) => p.id === selectedId) ?? null,
    [selectedId],
  );

  const handleSelectByIndex = useCallback((index: number) => {
    const wrapped = (index + POSTERS.length) % POSTERS.length;
    setSelectedId(POSTERS[wrapped].id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
      if (!selectedPoster) return;
      if (e.key === "ArrowRight") handleSelectByIndex(selectedPoster.index + 1);
      if (e.key === "ArrowLeft") handleSelectByIndex(selectedPoster.index - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPoster, handleSelectByIndex]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#03040a] text-slate-100 select-none">
      {!gridMode && !webglError ? (
        <div
          className="h-full w-full touch-none"
          onWheel={orbit.onWheel}
          onPointerDown={orbit.onPointerDown}
          onPointerMove={orbit.onPointerMove}
          onPointerUp={orbit.onPointerUp}
          onPointerCancel={orbit.onPointerUp}
        >
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 2.2, 14], fov: 45, near: 0.1, far: 180 }}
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

            <Starfield />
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
        <section className="h-full overflow-y-auto px-6 pt-24 pb-28">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {filteredPosters.map((poster) => (
              <button
                key={poster.id}
                type="button"
                onClick={() => setSelectedId(poster.id)}
                className="group overflow-hidden rounded-xl border border-cyan-400/20 bg-slate-950/70 text-left transition hover:border-purple-400/60"
              >
                <img
                  src={poster.thumbUrl}
                  alt={poster.title}
                  loading="lazy"
                  className="aspect-3/4 w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="p-2.5">
                  <p className="text-xs font-medium text-cyan-200">{poster.title}</p>
                  <p className="text-[11px] text-slate-400">{poster.year}</p>
                </div>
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
        onToggleGrid={() => setGridMode((v) => !v)}
        sensorEnabled={sensor.enabled}
        sensorError={sensor.error}
        onEnableSensor={sensor.requestSensor}
        onResetOrbit={orbit.resetOrbit}
      />

      <PosterInspectorModal
        poster={selectedPoster}
        total={POSTERS.length}
        onClose={() => setSelectedId(null)}
        onPrev={() => selectedPoster && handleSelectByIndex(selectedPoster.index - 1)}
        onNext={() => selectedPoster && handleSelectByIndex(selectedPoster.index + 1)}
      />
    </main>
  );
}