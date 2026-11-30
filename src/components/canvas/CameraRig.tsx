"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function CameraRig() {
  const lookAtTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.12, 0));

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const { pointerNormalized } = usePortfolioStore.getState();

    const targetX = pointerNormalized.x * 0.22;
    const targetY = -0.05 + pointerNormalized.y * 0.14;
    const targetZ = 5.6;

    easing.damp3(
      state.camera.position,
      [targetX, targetY, targetZ],
      0.26,
      safeDelta
    );

    easing.damp3(
      lookAtTargetRef.current,
      [pointerNormalized.x * 0.06, 0.14 + pointerNormalized.y * 0.04, 0],
      0.22,
      safeDelta
    );

    state.camera.lookAt(lookAtTargetRef.current);
  });

  return null;
}
