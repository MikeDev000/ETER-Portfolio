"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraRig } from "@/components/canvas/CameraRig";
import { CurvedGallery } from "@/components/canvas/CurvedGallery";
import { ParticleMask } from "@/components/canvas/ParticleMask";
import { TesseractScene } from "@/components/canvas/TesseractScene";
import { useMouseNormalized } from "@/hooks/useMouseNormalized";
import { usePortfolioStore } from "@/store/usePortfolioStore";

function detectWebGLCapability(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const probeCanvas = document.createElement("canvas");
    const gl =
      probeCanvas.getContext("webgl2") ||
      probeCanvas.getContext("webgl") ||
      probeCanvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function SceneContainer() {
  useMouseNormalized();
  const phase = usePortfolioStore((state) => state.phase);
  const webglSupported = usePortfolioStore((state) => state.webglSupported);

  useEffect(() => {
    if (!detectWebGLCapability()) {
      usePortfolioStore.getState().setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) {
    return null;
  }

  const isAbout = phase === "about";
  const bgHex = isAbout ? "#141413" : "#F8F7F4";
  const fogDensity = isAbout ? 0.022 : 0.06;

  return (
    <Canvas
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        touchAction: isAbout ? "auto" : "none",
        pointerEvents: isAbout ? "none" : "auto",
        userSelect: "none",
      }}
      dpr={[1, 2]}
      camera={{ position: [0, -0.05, 5.9], fov: 34, near: 0.1, far: 180 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        if (!gl.getContext()) {
          usePortfolioStore.getState().setWebglSupported(false);
        }
      }}
    >
      <color attach="background" args={[bgHex]} />
      <fogExp2 attach="fog" args={[bgHex, fogDensity]} />
      <Suspense fallback={null}>
        <CameraRig />
        <ParticleMask />
        <CurvedGallery />
        <TesseractScene />
      </Suspense>
    </Canvas>
  );
}
