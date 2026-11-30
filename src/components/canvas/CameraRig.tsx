"use client";

import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function CameraRig() {
  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const { pointerNormalized } = usePortfolioStore.getState();

    // Subtle spatial camera parallax keeping the 3D EntrySphere & Bust aligned
    const targetX = pointerNormalized.x * 0.08;
    const targetY = -0.05 + pointerNormalized.y * 0.05;
    const targetZ = 5.9;

    easing.damp3(
      state.camera.position,
      [targetX, targetY, targetZ],
      0.24,
      safeDelta
    );
  });

  return null;
}
