import { useEffect, useMemo, useRef } from "react";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitState } from "../hooks/useInputOrbit";

const STAR_COUNT = 1400;

interface StarfieldProps {
  orbitRef: MutableRefObject<OrbitState>;
}

function createCircleStarTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0.0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.32, "rgba(240, 249, 255, 0.95)");
    gradient.addColorStop(0.68, "rgba(186, 230, 253, 0.35)");
    gradient.addColorStop(1.0, "rgba(255, 255, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function Starfield({ orbitRef }: StarfieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const currentDispersionRef = useRef(0.35);

  const starTexture = useMemo(() => createCircleStarTexture(), []);

  const { directions, baseRadii, currentPositions, colors } = useMemo(() => {
    const dirs = new Float32Array(STAR_COUNT * 3);
    const radii = new Float32Array(STAR_COUNT);
    const current = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);

    const palette = [
      new THREE.Color("#f8fafc"),
      new THREE.Color("#bae6fd"),
      new THREE.Color("#67e8f9"),
      new THREE.Color("#d8b4fe"),
    ];

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < STAR_COUNT; i++) {
      const y = 1 - (i / (STAR_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;

      const dx = Math.cos(theta) * radiusAtY;
      const dy = y;
      const dz = Math.sin(theta) * radiusAtY;

      dirs[i * 3] = dx;
      dirs[i * 3 + 1] = dy;
      dirs[i * 3 + 2] = dz;

      const shellTier = (i % 5) / 4;
      const r = 10 + shellTier * 36 + ((i * 19) % 7) * 0.45;
      radii[i] = r;

      const initR = r * 0.35;
      current[i * 3] = dx * initR;
      current[i * 3 + 1] = dy * initR;
      current[i * 3 + 2] = dz * initR;

      const col = palette[i % palette.length];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }

    return {
      directions: dirs,
      baseRadii: radii,
      currentPositions: current,
      colors: starColors,
    };
  }, []);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(currentPositions, 3));
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geom;
  }, [currentPositions, colors]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      starTexture.dispose();
    };
  }, [geometry, starTexture]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    const rawPhase = orbitRef.current.phase;
    const targetDispersion = 0.35 + ((Math.sin(rawPhase * 0.85) + 1) * 0.5) * 0.95;
    currentDispersionRef.current = THREE.MathUtils.lerp(
      currentDispersionRef.current,
      targetDispersion,
      Math.min(1, delta * 3.5),
    );

    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const disp = currentDispersionRef.current;

    for (let i = 0; i < STAR_COUNT; i++) {
      const idx = i * 3;
      const r = baseRadii[i] * disp;
      arr[idx] = directions[idx] * r;
      arr[idx + 1] = directions[idx + 1] * r;
      arr[idx + 2] = directions[idx + 2] * r;
    }

    posAttr.needsUpdate = true;
    pointsRef.current.rotation.y += delta * 0.015;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      Math.sin(rawPhase * 0.5) * 0.12,
      Math.min(1, delta * 2),
    );
  });

  return (
    <points ref={pointsRef} geometry={geometry} raycast={() => null}>
      <pointsMaterial
        map={starTexture}
        vertexColors
        size={0.24}
        sizeAttenuation
        transparent
        opacity={0.9}
        alphaTest={0.01}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}