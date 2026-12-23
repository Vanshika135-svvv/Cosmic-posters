import { useCallback, useEffect, useRef, useState } from "react";

interface OrientationWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

export function useDeviceOrientation() {
  const tiltRef = useRef({ x: 0, y: 0 });
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const attachListener = useCallback(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const gamma = (e.gamma ?? 0) / 45;
      const beta = ((e.beta ?? 45) - 45) / 45;
      tiltRef.current.x = Math.max(-0.45, Math.min(0.45, gamma * 0.35));
      tiltRef.current.y = Math.max(-0.35, Math.min(0.35, beta * 0.25));
    };
    window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    setEnabled(true);
    setError(null);
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, []);

  const requestSensor = useCallback(async () => {
    const DeviceOrientation = window.DeviceOrientationEvent as unknown as OrientationWithPermission | undefined;
    if (!DeviceOrientation) {
      setError("Motion sensor not supported on this device.");
      return;
    }
    try {
      if (typeof DeviceOrientation.requestPermission === "function") {
        const res = await DeviceOrientation.requestPermission();
        if (res !== "granted") {
          setError("Motion permission denied.");
          return;
        }
      }
      attachListener();
    } catch {
      setError("Could not enable motion sensor.");
    }
  }, [attachListener]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (enabled) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      tiltRef.current.x = nx * 0.14;
      tiltRef.current.y = -ny * 0.1;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [enabled]);

  return { tiltRef, enabled, error, requestSensor };
}