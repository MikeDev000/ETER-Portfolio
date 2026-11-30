import { create } from "zustand";
import {
  GALLERY_ARC_STEP_DEG,
  PORTFOLIO_PROJECTS,
} from "@/data/projects";

export type ExperiencePhase = "intro" | "gallery" | "editorial";

export interface PointerNormalized {
  x: number;
  y: number;
}

export interface GalleryState {
  phase: ExperiencePhase;
  activeProjectId: string | null;
  lastActiveProjectId: string;
  hoveredProjectId: string | null;
  targetScrollDeg: number;
  currentScrollDeg: number;
  galleryDragMoved: boolean;
  pointerNormalized: PointerNormalized;
  pointerWorld: [number, number, number];
  pointerOnMask: boolean;
  sphereHovered: boolean;
  webglSupported: boolean;
}

export interface PortfolioActions {
  setPhase: (phase: ExperiencePhase) => void;
  setActiveProject: (projectId: string | null) => void;
  setHoveredProject: (projectId: string | null) => void;
  setTargetScrollDeg: (deg: number) => void;
  addScrollDeg: (deltaDeg: number) => void;
  stepGallery: (direction: -1 | 1) => void;
  setCurrentScrollDeg: (deg: number) => void;
  setGalleryDragMoved: (moved: boolean) => void;
  setPointerNormalized: (x: number, y: number) => void;
  setPointerWorld: (x: number, y: number, z: number, active: boolean) => void;
  setSphereHovered: (hovered: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
}

export type PortfolioStore = GalleryState & PortfolioActions;

export const MAX_GALLERY_ARC_DEG =
  ((PORTFOLIO_PROJECTS.length - 1) / 2) * GALLERY_ARC_STEP_DEG;

export function clampGalleryArc(deg: number): number {
  return Math.max(-MAX_GALLERY_ARC_DEG, Math.min(MAX_GALLERY_ARC_DEG, deg));
}

export const usePortfolioStore = create<PortfolioStore>()((set) => ({
  phase: "intro",
  activeProjectId: null,
  lastActiveProjectId: "obra-03",
  hoveredProjectId: null,
  targetScrollDeg: -13, // Starts centered near Obra III as in Stitch prototype
  currentScrollDeg: -13,
  galleryDragMoved: false,
  pointerNormalized: { x: 0, y: 0 },
  pointerWorld: [0, 0, 10],
  pointerOnMask: false,
  sphereHovered: false,
  webglSupported: true,

  setPhase: (phase) =>
    set({
      phase,
      activeProjectId: null,
      hoveredProjectId: null,
      sphereHovered: false,
    }),

  setActiveProject: (projectId) =>
    set((state) => {
      if (!projectId) {
        return { activeProjectId: null };
      }
      const matched = PORTFOLIO_PROJECTS.find((p) => p.id === projectId);
      return {
        activeProjectId: projectId,
        lastActiveProjectId: projectId,
        hoveredProjectId: null,
        targetScrollDeg: matched
          ? clampGalleryArc(matched.arcAngleDeg)
          : state.targetScrollDeg,
      };
    }),

  setHoveredProject: (projectId) => set({ hoveredProjectId: projectId }),

  setTargetScrollDeg: (deg) => set({ targetScrollDeg: clampGalleryArc(deg) }),

  addScrollDeg: (deltaDeg) =>
    set((state) => ({
      targetScrollDeg: clampGalleryArc(state.targetScrollDeg + deltaDeg),
    })),

  stepGallery: (direction) =>
    set((state) => ({
      targetScrollDeg: clampGalleryArc(
        state.targetScrollDeg + direction * GALLERY_ARC_STEP_DEG
      ),
    })),

  setCurrentScrollDeg: (deg) => set({ currentScrollDeg: deg }),

  setGalleryDragMoved: (moved) => set({ galleryDragMoved: moved }),

  setPointerNormalized: (x, y) =>
    set({
      pointerNormalized: { x, y },
    }),

  setPointerWorld: (x, y, z, active) =>
    set({
      pointerWorld: [x, y, z],
      pointerOnMask: active,
    }),

  setSphereHovered: (hovered) => set({ sphereHovered: hovered }),

  setWebglSupported: (supported) =>
    set((state) => ({
      webglSupported: supported,
      phase: !supported ? "editorial" : state.phase,
    })),
}));
