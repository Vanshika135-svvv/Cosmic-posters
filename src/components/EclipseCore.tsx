import { useRef } from "react";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitState } from "../hooks/useInputOrbit";

export function EclipseCore({ orbitRef }: { orbitRef: MutableRefObject<OrbitState> }) {
  const coronaRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    orbitRef.current.angle += orbitRef.current.velocity * delta * 60;
    orbitRef.current.velocity *= 0.94;
    if (Math.abs(orbitRef.current.velocity) < 0.0014) {
      orbitRef.current.velocity = 0.0014;
    }

    const eclipseShift = 1 + Math.sin(t * 0.45 + orbitRef.current.phase) * 0.14;
    if (coronaRef.current) {
      coronaRef.current.scale.setScalar(eclipseShift);
      coronaRef.current.rotation.z += delta * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.14;
    }
  });

  return (
    <group raycast={() => null}>
      <mesh>
        <sphereGeometry args={[2.1, 48, 48]} />
        <meshStandardMaterial color="#05060d" roughness={0.9} metalness={0.2} />
      </mesh>
      <mesh ref={coronaRef}>
        <torusGeometry args={[2.22, 0.12, 24, 128]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.75} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[4.4, 0.03, 16, 128]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.45} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}