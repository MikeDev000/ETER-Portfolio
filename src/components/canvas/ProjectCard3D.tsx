"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import {
  GALLERY_CYLINDER_RADIUS,
  type PortfolioProject,
} from "@/data/projects";
import { drawCyberClassicalArtwork } from "@/lib/artworkRenderer";
import { degToRad } from "@/lib/math";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const CARD_WIDTH_3D = 1.52;
const CARD_HEIGHT_3D = 2.16;
const TEX_WIDTH = 576;
const TEX_HEIGHT = 820;

const COLOR_BORDER_REST = new THREE.Color("#E5E2DC");
const COLOR_BORDER_ACTIVE = new THREE.Color("#141413");

function renderCardCanvas(
  canvas: HTMLCanvasElement,
  project: PortfolioProject,
  loadedImage: HTMLImageElement | null
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const pad = 32;

  // Alabaster card surface
  ctx.fillStyle = "#F8F7F4";
  ctx.fillRect(0, 0, w, h);

  // Header: Terracotta dot + Roman numeral (left) & Year (right)
  const headerBottomY = pad + 38;
  ctx.fillStyle = "#C84B31";
  ctx.beginPath();
  ctx.arc(pad + 6, pad + 14, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#141413";
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(project.roman, pad + 20, pad + 15);

  ctx.font = '400 21px "JetBrains Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText(project.year, w - pad, pad + 15);

  // 1px Stone Travertine header divider
  ctx.strokeStyle = "#E5E2DC";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, headerBottomY);
  ctx.lineTo(w - pad, headerBottomY);
  ctx.stroke();

  // 3:4 Artwork Plate
  const plateX = pad;
  const plateY = headerBottomY + 24;
  const plateW = w - pad * 2;
  const plateH = Math.round(plateW * (4 / 3) * 0.84);

  if (loadedImage && loadedImage.complete && loadedImage.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(plateX, plateY, plateW, plateH);
    ctx.clip();
    ctx.drawImage(loadedImage, plateX, plateY, plateW, plateH);
    ctx.restore();
  } else {
    drawCyberClassicalArtwork(ctx, project, plateX, plateY, plateW, plateH);
  }

  // Title (Cormorant Garamond) & Discipline (Inter)
  const titleY = plateY + plateH + 38;
  ctx.fillStyle = "#141413";
  ctx.font = '600 42px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(project.title, pad, titleY);

  ctx.fillStyle = "#141413";
  ctx.font = '400 22px "Inter", system-ui, sans-serif';
  ctx.fillText(project.discipline, pad, titleY + 52);
}

export interface ProjectCard3DProps {
  project: PortfolioProject;
}

export function ProjectCard3D({ project }: ProjectCard3DProps) {
  const gl = useThree((state) => state.gl);
  const groupRef = useRef<THREE.Group>(null);
  const cardMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const borderMatRef = useRef<THREE.LineBasicMaterial>(null);

  const zOffsetStateRef = useRef<{ value: number }>({ value: 0 });
  const opacityStateRef = useRef<{ value: number }>({ value: 1 });
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const borderColorRef = useRef<THREE.Color>(COLOR_BORDER_REST.clone());

  const { cardGeometry, borderGeometry, texture } = useMemo(() => {
    const planeGeo = new THREE.PlaneGeometry(CARD_WIDTH_3D, CARD_HEIGHT_3D);
    const edgesGeo = new THREE.EdgesGeometry(planeGeo);

    const canvas = document.createElement("canvas");
    canvas.width = TEX_WIDTH;
    canvas.height = TEX_HEIGHT;
    renderCardCanvas(canvas, project, null);

    const canvasTex = new THREE.CanvasTexture(canvas);
    canvasTex.colorSpace = THREE.SRGBColorSpace;
    canvasTex.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
    canvasTex.needsUpdate = true;

    return {
      cardGeometry: planeGeo,
      borderGeometry: edgesGeo,
      texture: canvasTex,
    };
  }, [gl, project]);

  // Automatically load real project image when provided in src/data/projects.ts
  useEffect(() => {
    if (!project.image) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const canvas = texture.image as HTMLCanvasElement;
      renderCardCanvas(canvas, project, img);
      texture.needsUpdate = true;
    };
    img.src = project.image;

    return () => {
      cancelled = true;
    };
  }, [project, texture]);

  // Re-render canvas once web fonts finish loading so Cormorant Garamond & JetBrains Mono are crisp
  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    let active = true;
    document.fonts.ready.then(() => {
      if (!active) return;
      const canvas = texture.image as HTMLCanvasElement;
      if (canvas) {
        renderCardCanvas(canvas, project, null);
        texture.needsUpdate = true;
      }
    });
    return () => {
      active = false;
    };
  }, [project, texture]);

  // Explicit GPU memory cleanup on unmount
  useEffect(() => {
    const cardMat = cardMatRef.current;
    const borderMat = borderMatRef.current;
    return () => {
      cardGeometry.dispose();
      borderGeometry.dispose();
      texture.dispose();
      cardMat?.dispose();
      borderMat?.dispose();
    };
  }, [cardGeometry, borderGeometry, texture]);

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (usePortfolioStore.getState().phase !== "gallery") return;
    usePortfolioStore.getState().setHoveredProject(project.id);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const store = usePortfolioStore.getState();
    if (store.hoveredProjectId === project.id) {
      store.setHoveredProject(null);
    }
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const store = usePortfolioStore.getState();
    if (store.phase !== "gallery" || store.galleryDragMoved) return;
    store.setActiveProject(project.id);
  };

  useFrame((_, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const {
      phase,
      currentScrollDeg,
      activeProjectId,
      hoveredProjectId,
      pointerNormalized,
    } = usePortfolioStore.getState();

    const isSelected = activeProjectId === project.id;
    const isHovered = hoveredProjectId === project.id;

    // STRICT RULE: Hover NEVER elevates Z. Only click (isSelected) elevates Z (+1.35 units toward camera)
    const targetZOffset = isSelected ? 1.35 : 0;
    easing.damp(
      zOffsetStateRef.current,
      "value",
      targetZOffset,
      0.16,
      safeDelta
    );

    // Adjacent cards dim to 0.32 when a card is elevated in Z
    const phaseAlpha = phase === "gallery" ? 1 : 0;
    const selectionAlpha = activeProjectId ? (isSelected ? 1.0 : 0.32) : 1.0;
    easing.damp(
      opacityStateRef.current,
      "value",
      phaseAlpha * selectionAlpha,
      0.18,
      safeDelta
    );

    // Subtle border contrast feedback on hover or selection (#E5E2DC -> #141413)
    const targetBorderColor =
      isHovered || isSelected ? COLOR_BORDER_ACTIVE : COLOR_BORDER_REST;
    borderColorRef.current.lerp(targetBorderColor, Math.min(1, safeDelta * 14));

    if (cardMatRef.current) {
      cardMatRef.current.opacity = opacityStateRef.current.value;
    }
    if (borderMatRef.current) {
      borderMatRef.current.color.copy(borderColorRef.current);
      borderMatRef.current.opacity = opacityStateRef.current.value;
    }

    if (groupRef.current) {
      const relativeAngleDeg = project.arcAngleDeg - currentScrollDeg;
      const angleRad = degToRad(relativeAngleDeg);

      // Concave cylinder coordinates matches Stitch formula
      const x = Math.sin(angleRad) * GALLERY_CYLINDER_RADIUS;
      const z =
        (Math.cos(angleRad) - 1) * GALLERY_CYLINDER_RADIUS * -0.55 -
        0.55 +
        zOffsetStateRef.current.value;

      // mousemove = damped 3D spatial perspective articulation (hover NEVER elevates Z)
      const parallaxScale = activeProjectId ? 0.25 : 1;
      easing.damp(
        pointerTiltRef.current,
        "x",
        pointerNormalized.x * parallaxScale,
        0.15,
        safeDelta
      );
      easing.damp(
        pointerTiltRef.current,
        "y",
        pointerNormalized.y * parallaxScale,
        0.15,
        safeDelta
      );

      const tiltY = degToRad(-pointerTiltRef.current.x * 4.6);
      const tiltX = degToRad(pointerTiltRef.current.y * 3.6);
      const rotY = degToRad(-relativeAngleDeg * 0.85) + tiltY;

      groupRef.current.position.set(x, -0.04, z);
      groupRef.current.rotation.set(tiltX, rotY, 0);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        geometry={cardGeometry}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <meshBasicMaterial
          ref={cardMatRef}
          map={texture}
          transparent
          opacity={1}
          toneMapped={false}
          fog={false}
        />
      </mesh>

      <lineSegments geometry={borderGeometry} position={[0, 0, 0.003]}>
        <lineBasicMaterial
          ref={borderMatRef}
          color={COLOR_BORDER_REST}
          transparent
          opacity={1}
          toneMapped={false}
          fog={false}
        />
      </lineSegments>
    </group>
  );
}
