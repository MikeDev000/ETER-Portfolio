"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { ProjectCard3D } from "@/components/canvas/ProjectCard3D";
import { PORTFOLIO_PROJECTS } from "@/data/projects";
import { degToRad } from "@/lib/math";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function CurvedGallery() {
  const gl = useThree((state) => state.gl);
  const isMobile = useThree((state) => state.size.width < 768);
  const galleryGroupRef = useRef<THREE.Group>(null);
  const scrollStateRef = useRef<{ value: number }>({
    value: usePortfolioStore.getState().currentScrollDeg,
  });
  const transitionScaleRef = useRef<{ value: number }>({ value: 0.92 });
  const spatialTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const dragStateRef = useRef<{
    isDragging: boolean;
    pointerId: number | null;
    startX: number;
    startScrollDeg: number;
  }>({
    isDragging: false,
    pointerId: null,
    startX: 0,
    startScrollDeg: 0,
  });

  // Continuous horizontal scroll via drag (pointer/mouse) & wheel/trackpad in gallery phase
  useEffect(() => {
    let resetDragTimer: number | null = null;

    const isInteractiveHudElement = (target: EventTarget | null): boolean => {
      const el = target as Element | null;
      if (!el || typeof el.closest !== "function") return false;
      return Boolean(
        el.closest(
          "button, a, input, textarea, select, #project-fullscreen-view.is-expanded"
        )
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      const store = usePortfolioStore.getState();
      if (store.phase !== "gallery" || store.activeProjectId !== null) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (isInteractiveHudElement(event.target)) return;

      if (resetDragTimer !== null) {
        window.clearTimeout(resetDragTimer);
        resetDragTimer = null;
      }

      // Catch the cylinder smoothly at its exact current position even if mid-glide
      dragStateRef.current.isDragging = true;
      dragStateRef.current.pointerId = event.pointerId;
      dragStateRef.current.startX = event.clientX;
      dragStateRef.current.startScrollDeg = store.currentScrollDeg;
      store.setTargetScrollDeg(store.currentScrollDeg);
      store.setGalleryDragMoved(false);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragStateRef.current.isDragging) return;
      if (
        dragStateRef.current.pointerId !== null &&
        event.pointerId !== dragStateRef.current.pointerId
      ) {
        return;
      }

      const store = usePortfolioStore.getState();
      if (store.phase !== "gallery" || store.activeProjectId !== null) {
        dragStateRef.current.isDragging = false;
        dragStateRef.current.pointerId = null;
        return;
      }

      const dx = event.clientX - dragStateRef.current.startX;
      if (Math.abs(dx) > 5 && !store.galleryDragMoved) {
        store.setGalleryDragMoved(true);
      }

      const sensitivity = window.innerWidth < 768 ? 0.18 : 0.12;
      store.setTargetScrollDeg(
        dragStateRef.current.startScrollDeg - dx * sensitivity
      );
    };

    const endDrag = () => {
      if (!dragStateRef.current.isDragging) return;
      dragStateRef.current.isDragging = false;
      dragStateRef.current.pointerId = null;

      resetDragTimer = window.setTimeout(() => {
        usePortfolioStore.getState().setGalleryDragMoved(false);
        resetDragTimer = null;
      }, 80);
    };

    const handleWheel = (event: WheelEvent) => {
      const store = usePortfolioStore.getState();
      if (store.phase !== "gallery" || store.activeProjectId !== null) return;

      const el = event.target as Element | null;
      if (
        el &&
        typeof el.closest === "function" &&
        el.closest("#project-fullscreen-view.is-expanded")
      ) {
        return;
      }

      event.preventDefault();

      const rawDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;

      // Normalize across DOM_DELTA_PIXEL (0), DOM_DELTA_LINE (1, e.g. Firefox Linux), DOM_DELTA_PAGE (2)
      const normalizedDeltaPx =
        event.deltaMode === 1
          ? rawDelta * 18
          : event.deltaMode === 2
            ? rawDelta * 320
            : rawDelta;

      store.addScrollDeg(normalizedDeltaPx * 0.075);
    };

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", endDrag, { passive: true });
    window.addEventListener("pointercancel", endDrag, { passive: true });
    window.addEventListener("blur", endDrag);
    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      if (resetDragTimer !== null) {
        window.clearTimeout(resetDragTimer);
      }
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("blur", endDrag);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [gl]);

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
      Math.abs(scrollStateRef.current.value - store.targetScrollDeg) < 0.005
    ) {
      scrollStateRef.current.value = store.targetScrollDeg;
    }

    if (
      scrollStateRef.current.value !== store.currentScrollDeg &&
      (Math.abs(scrollStateRef.current.value - store.currentScrollDeg) > 0.01 ||
        scrollStateRef.current.value === store.targetScrollDeg)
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

    // Passive 3D spatial tilt of the concave cylinder driven by mousemove (X, Y)
    const parallaxScale = store.activeProjectId ? 0.25 : 1;
    const targetTiltX = isGallery
      ? degToRad(store.pointerNormalized.y * 3.6 * parallaxScale)
      : 0;
    const targetTiltY = isGallery
      ? degToRad(-store.pointerNormalized.x * 4.8 * parallaxScale)
      : 0;

    easing.damp(spatialTiltRef.current, "x", targetTiltX, 0.18, safeDelta);
    easing.damp(spatialTiltRef.current, "y", targetTiltY, 0.18, safeDelta);

    if (galleryGroupRef.current) {
      galleryGroupRef.current.visible = isGallery;
      galleryGroupRef.current.scale.setScalar(transitionScaleRef.current.value);
      galleryGroupRef.current.rotation.set(
        spatialTiltRef.current.x,
        spatialTiltRef.current.y,
        0
      );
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
