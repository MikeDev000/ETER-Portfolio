"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { ProjectCard3D } from "@/components/canvas/ProjectCard3D";
import { PORTFOLIO_PROJECTS } from "@/data/projects";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function CurvedGallery() {
  const isMobile = useThree((state) => state.size.width < 768);
  const galleryGroupRef = useRef<THREE.Group>(null);
  const scrollStateRef = useRef<{ value: number }>({
    value: usePortfolioStore.getState().currentScrollDeg,
  });
  const transitionScaleRef = useRef<{ value: number }>({ value: 0.92 });

  const dragStateRef = useRef<{
    isDragging: boolean;
    startX: number;
    startScrollDeg: number;
  }>({
    isDragging: false,
    startX: 0,
    startScrollDeg: 0,
  });

  // Continuous horizontal scroll via drag & mouse wheel in gallery phase
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const store = usePortfolioStore.getState();
      if (store.phase !== "gallery" || store.activeProjectId !== null) return;

      // Ignore clicks on HUD buttons
      const targetEl = event.target as HTMLElement | null;
      if (targetEl && targetEl.closest("button, a, header, footer")) return;

      dragStateRef.current.isDragging = true;
      dragStateRef.current.startX = event.clientX;
      dragStateRef.current.startScrollDeg = store.targetScrollDeg;
      store.setGalleryDragMoved(false);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragStateRef.current.isDragging) return;
      const store = usePortfolioStore.getState();
      if (store.phase !== "gallery") return;

      const dx = event.clientX - dragStateRef.current.startX;
      if (Math.abs(dx) > 5 && !store.galleryDragMoved) {
        store.setGalleryDragMoved(true);
      }
      store.setTargetScrollDeg(
        dragStateRef.current.startScrollDeg - dx * 0.12
      );
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.isDragging) return;
      dragStateRef.current.isDragging = false;
      window.setTimeout(() => {
        usePortfolioStore.getState().setGalleryDragMoved(false);
      }, 60);
    };

    const handleWheel = (event: WheelEvent) => {
      const store = usePortfolioStore.getState();
      if (store.phase !== "gallery" || store.activeProjectId !== null) return;

      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      store.addScrollDeg(delta * 0.065);
    };

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, {
      passive: true,
    });
    window.addEventListener("wheel", handleWheel, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const store = usePortfolioStore.getState();
    const isGallery = store.phase === "gallery";

    // Smooth horizontal arc interpolation (physical damping)
    easing.damp(
      scrollStateRef.current,
      "value",
      store.targetScrollDeg,
      0.18,
      safeDelta
    );

    if (
      Math.abs(scrollStateRef.current.value - store.currentScrollDeg) > 0.01
    ) {
      store.setCurrentScrollDeg(scrollStateRef.current.value);
    }

    // Smooth spatial transition scale when entering/leaving gallery
    const baseResponsiveScale = isMobile ? 0.76 : 1.0;
    const targetScale = isGallery
      ? baseResponsiveScale
      : baseResponsiveScale * 0.9;
    easing.damp(
      transitionScaleRef.current,
      "value",
      targetScale,
      0.22,
      safeDelta
    );

    if (galleryGroupRef.current) {
      galleryGroupRef.current.visible = isGallery;
      galleryGroupRef.current.scale.setScalar(transitionScaleRef.current.value);
    }
  });

  return (
    <group ref={galleryGroupRef} visible={false}>
      {PORTFOLIO_PROJECTS.map((project) => (
        <ProjectCard3D key={project.id} project={project} />
      ))}
    </group>
  );
}
