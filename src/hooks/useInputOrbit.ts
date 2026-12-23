import { useCallback, useRef } from "react";
import type { PointerEvent, WheelEvent } from "react";

export interface OrbitState {
  angle: number;
  velocity: number;
  phase: number;
}

export function useInputOrbit() {
  const stateRef = useRef<OrbitState>({ angle: 0, velocity: 0.0018, phase: 0 });
  const dragRef = useRef<{ active: boolean; lastX: number; moved: number }>({
    active: false,
    lastX: 0,
    moved: 0,
  });
  const wasDraggingRef = useRef(false);

  const onWheel = useCallback((e: WheelEvent<HTMLDivElement>) => {
    stateRef.current.velocity += (e.deltaY + e.deltaX) * 0.000018;
    stateRef.current.phase += e.deltaY * 0.0004;
  }, []);

  const onPointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, moved: 0 };
    wasDraggingRef.current = false;
  }, []);

  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    dragRef.current.moved += Math.abs(dx);
    if (dragRef.current.moved > 6) wasDraggingRef.current = true;
    stateRef.current.velocity -= dx * 0.00065;
  }, []);

  const onPointerUp = useCallback(() => {
    dragRef.current.active = false;
  }, []);

  const resetOrbit = useCallback(() => {
    stateRef.current = { angle: 0, velocity: 0.0018, phase: 0 };
  }, []);

  return { stateRef, wasDraggingRef, onWheel, onPointerDown, onPointerMove, onPointerUp, resetOrbit };
}