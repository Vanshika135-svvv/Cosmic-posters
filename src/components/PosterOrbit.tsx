import { useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PosterItem } from "../types/poster";
import type { OrbitState } from "../hooks/useInputOrbit";

interface Props {
  posters: PosterItem[];
  orbitRef: MutableRefObject<OrbitState>;
  sensorRef: MutableRefObject<{ x: number; y: number }>;
  wasDraggingRef: MutableRefObject<boolean>;
  onSelectPoster: (poster: PosterItem) => void;
}

function PosterCard({
  poster,
  total,
  orbitRef,
  wasDraggingRef,
  onSelect,
}: {
  poster: PosterItem;
  total: number;
  orbitRef: MutableRefObject<OrbitState>;
  wasDraggingRef: MutableRefObject<boolean>;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(poster.thumbUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [poster.thumbUrl]);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(() => {
    if (!meshRef.current) return;
    const baseAngle = (poster.index / Math.max(total, 1)) * Math.PI * 2;
    const theta = baseAngle + orbitRef.current.angle;
    const radiusX = 7.4;
    const radiusZ = 5.4;

    meshRef.current.position.set(
      Math.cos(theta) * radiusX,
      Math.sin(theta * 2 + orbitRef.current.phase) * 1.15,
      Math.sin(theta) * radiusZ,
    );
    meshRef.current.lookAt(0, meshRef.current.position.y * 0.4, 16);
    const targetScale = hovered ? 1.22 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (!wasDraggingRef.current) onSelect();
      }}
    >
      <planeGeometry args={[1.35, 1.9]} />
      <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function PosterOrbit({ posters, orbitRef, sensorRef, wasDraggingRef, onSelectPoster }: Props) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, sensorRef.current.x, 0.08);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, sensorRef.current.y, 0.08);
  });

  return (
    <group ref={groupRef}>
      {posters.map((poster) => (
        <PosterCard
          key={poster.id}
          poster={poster}
          total={posters.length}
          orbitRef={orbitRef}
          wasDraggingRef={wasDraggingRef}
          onSelect={() => onSelectPoster(poster)}
        />
      ))}
    </group>
  );
}