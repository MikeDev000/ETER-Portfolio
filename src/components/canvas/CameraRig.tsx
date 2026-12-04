"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import {
  type ExperiencePhase,
  usePortfolioStore,
} from "@/store/usePortfolioStore";

export function CameraRig() {
  const prevPhaseRef = useRef<ExperiencePhase>("intro");
  const aboutDepthRef = useRef<{ value: number }>({ value: 0 });
  const aboutMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const galleryLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const fovStateRef = useRef<{ value: number }>({ value: 34 });

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const {
      phase,
      aboutStage,
      activeProjectId,
      transitionStage,
      transitionTarget,
      pointerNormalized,
    } = usePortfolioStore.getState();
    const cam = state.camera as THREE.PerspectiveCamera;

    // Synchronize lens & entry position at the exact peak of the 4D dimensional fold
    if (prevPhaseRef.current !== phase) {
      const enteringAbout = phase === "about";
      const leavingAbout = prevPhaseRef.current === "about";
      prevPhaseRef.current = phase;

      if (enteringAbout) {
        // Start further back along +Z with wide FOV so unfolding glides forward into Stage 0
        aboutDepthRef.current.value = -0.22;
        fovStateRef.current.value = 74;
        cam.fov = 74;
        cam.far = 180;
        cam.position.set(0, 0, 28.5);
        cam.lookAt(0, 0, 4.5);
        cam.updateProjectionMatrix();
      } else if (leavingAbout) {
        // Arrive into 3D gallery from slight depth pullback & settle smoothly to 5.9
        fovStateRef.current.value = 44;
        cam.fov = 44;
        cam.far = 100;
        cam.position.set(0, -0.05, 7.6);
        cam.lookAt(0, 0, 0);
        cam.updateProjectionMatrix();
      }
    }

    if (phase === "about") {
      const isFoldingOut =
        transitionStage === "folding" && transitionTarget === "gallery";

      const targetDepth = isFoldingOut ? aboutStage / 3 + 0.35 : aboutStage / 3;
      const targetFov = isFoldingOut ? 28 : 58;

      easing.damp(
        aboutDepthRef.current,
        "value",
        targetDepth,
        isFoldingOut ? 0.18 : 0.28,
        safeDelta
      );
      easing.damp(
        fovStateRef.current,
        "value",
        targetFov,
        0.2,
        safeDelta
      );

      if (Math.abs(cam.fov - fovStateRef.current.value) > 0.05) {
        cam.fov = fovStateRef.current.value;
        cam.updateProjectionMatrix();
      }

      easing.damp(
        aboutMouseRef.current,
        "x",
        pointerNormalized.x,
        0.18,
        safeDelta
      );
      easing.damp(
        aboutMouseRef.current,
        "y",
        pointerNormalized.y,
        0.18,
        safeDelta
      );

      const targetZ = 12 - aboutDepthRef.current.value * 75;
      cam.position.set(
        aboutMouseRef.current.x * 2.2,
        aboutMouseRef.current.y * 1.4,
        targetZ
      );
      cam.lookAt(
        aboutMouseRef.current.x * 0.6,
        aboutMouseRef.current.y * 0.4,
        targetZ - 24
      );
      return;
    }

    // Plunge forward through the gallery plane when folding into the 4D Tesseract
    const isFoldingToAbout =
      transitionStage === "folding" && transitionTarget === "about";
    const targetFov = isFoldingToAbout ? 68 : 34;
    const targetZ = isFoldingToAbout ? 2.2 : 5.9;

    easing.damp(fovStateRef.current, "value", targetFov, 0.18, safeDelta);
    if (Math.abs(cam.fov - fovStateRef.current.value) > 0.05) {
      cam.fov = fovStateRef.current.value;
      cam.updateProjectionMatrix();
    }

    const isGallery = phase === "gallery";
    const parallaxScale = activeProjectId ? 0.3 : 1;

    const targetX = isGallery
      ? pointerNormalized.x * 0.44 * parallaxScale
      : pointerNormalized.x * 0.08;
    const targetY = isGallery
      ? -0.05 + pointerNormalized.y * 0.28 * parallaxScale
      : -0.05 + pointerNormalized.y * 0.05;

    easing.damp3(
      cam.position,
      [targetX, targetY, targetZ],
      isFoldingToAbout ? 0.16 : isGallery ? 0.18 : 0.24,
      safeDelta
    );

    const lookX = isGallery ? -pointerNormalized.x * 0.11 * parallaxScale : 0;
    const lookY = isGallery
      ? -0.04 - pointerNormalized.y * 0.07 * parallaxScale
      : 0;
    const lookZ = isGallery ? -0.45 : 0;

    easing.damp3(
      galleryLookAtRef.current,
      [lookX, lookY, lookZ],
      0.2,
      safeDelta
    );
    cam.lookAt(galleryLookAtRef.current);
  });

  return null;
}
