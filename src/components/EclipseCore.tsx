import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { OrbitState } from "../hooks/useInputOrbit";

interface EclipseCoreProps {
  orbitRef: MutableRefObject<OrbitState>;
}

export function EclipseCore({ orbitRef }: EclipseCoreProps) {
  useFrame((_, delta) => {
    const state = orbitRef.current;
    state.angle += state.velocity * delta * 60;
    state.velocity *= 0.94;

    if (Math.abs(state.velocity) < 0.0014) {
      state.velocity = state.velocity >= 0 ? 0.0014 : -0.0014;
    }
  });

  return null;
}