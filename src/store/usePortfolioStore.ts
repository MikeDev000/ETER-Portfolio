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
  hoveredProjectId: string | null;
  targetScrollDeg: number;
  currentScrollDeg: number;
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
  setPointerNormalized: (x: number, y: number) => void;
  setPointerWorld: (x: number, y: number, z: number, active: boolean) => void;
  setSphereHovered: (hovered: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
}

export type PortfolioStore = GalleryState & PortfolioActions;

const MAX_ARC_DEG =
  ((PORTFOLIO_PROJECTS.length - 1) / 2) * GALLERY_ARC_STEP_DEG;

function clampScroll(deg: number): number {
  return Math.max(-MAX_ARC_DEG, Math.min(MAX_ARC_DEG, deg));
}

export const usePortfolioStore = create<PortfolioStore>()((set) => ({
  phase: "intro",
  activeProjectId: null,
  hoveredProjectId: null,
  targetScrollDeg: 0,
  currentScrollDeg: 0,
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
        targetScrollDeg: matched
          ? clampScroll(matched.arcAngleDeg)
          : state.targetScrollDeg,
      };
    }),

  setHoveredProject: (projectId) => set({ hoveredProjectId: projectId }),

  setTargetScrollDeg: (deg) => set({ targetScrollDeg: clampScroll(deg) }),

  addScrollDeg: (deltaDeg) =>
    set((state) => ({
      targetScrollDeg: clampScroll(state.targetScrollDeg + deltaDeg),
    })),

  stepGallery: (direction) =>
    set((state) => ({
      targetScrollDeg: clampScroll(
        state.targetScrollDeg + direction * GALLERY_ARC_STEP_DEG
      ),
    })),

  setCurrentScrollDeg: (deg) => set({ currentScrollDeg: deg }),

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
