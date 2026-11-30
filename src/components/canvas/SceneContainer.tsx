"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraRig } from "@/components/canvas/CameraRig";
import { CurvedGallery } from "@/components/canvas/CurvedGallery";
import { ParticleMask } from "@/components/canvas/ParticleMask";
import { useMouseNormalized } from "@/hooks/useMouseNormalized";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function SceneContainer() {
  useMouseNormalized();

  return (
    <Canvas
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
      dpr={[1, 2]}
      camera={{ position: [0, -0.05, 5.9], fov: 34, near: 0.1, far: 100 }}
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
      <color attach="background" args={["#F8F7F4"]} />
      <fogExp2 attach="fog" args={["#F8F7F4", 0.06]} />
      <Suspense fallback={null}>
        <CameraRig />
        <ParticleMask />
        <CurvedGallery />
      </Suspense>
    </Canvas>
  );
}
