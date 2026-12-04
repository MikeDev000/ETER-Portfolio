import {
  create,
  type StateCreator,
  type StoreApi,
  type UseBoundStore,
} from "zustand";
import {
  GALLERY_ARC_STEP_DEG,
  PORTFOLIO_PROJECTS,
} from "@/data/projects";

export type ExperiencePhase = "intro" | "gallery" | "about";
export type AboutStageIndex = 0 | 1 | 2 | 3;
export type TransitionStage = "idle" | "folding" | "unfolding";

export interface PointerNormalized {
  x: number;
  y: number;
}

export interface GalleryState {
  phase: ExperiencePhase;
  aboutStage: AboutStageIndex;
  transitionStage: TransitionStage;
  transitionTarget: ExperiencePhase | null;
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
  startDimensionalTransition: (target: "gallery" | "about") => void;
  setTransitionStage: (
    stage: TransitionStage,
    target?: ExperiencePhase | null
  ) => void;
  setAboutStage: (stage: AboutStageIndex) => void;
  stepAboutStage: (direction: -1 | 1) => void;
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

export function getClosestProjectIndex(scrollDeg: number): number {
  return Math.max(
    0,
    Math.min(
      PORTFOLIO_PROJECTS.length - 1,
      Math.round((scrollDeg + MAX_GALLERY_ARC_DEG) / GALLERY_ARC_STEP_DEG)
    )
  );
}

function clampAboutStage(index: number): AboutStageIndex {
  return Math.max(0, Math.min(3, index)) as AboutStageIndex;
}

type PortfolioSet = Parameters<StateCreator<PortfolioStore>>[0];

function createPortfolioActions(set: PortfolioSet): PortfolioActions {
  return {
    setPhase: (phase) =>
      set((state) => ({
        phase,
        aboutStage: phase === "about" ? 0 : state.aboutStage,
        activeProjectId: null,
        hoveredProjectId: null,
        sphereHovered: false,
      })),

    startDimensionalTransition: (target) =>
      set((state) => {
        if (state.transitionStage !== "idle" || state.phase === target) {
          return state;
        }
        return {
          transitionStage: "folding",
          transitionTarget: target,
          activeProjectId: null,
          hoveredProjectId: null,
          sphereHovered: false,
        };
      }),

    setTransitionStage: (stage, target = null) =>
      set({
        transitionStage: stage,
        transitionTarget: target,
      }),

    setAboutStage: (stage) => set({ aboutStage: clampAboutStage(stage) }),

    stepAboutStage: (direction) =>
      set((state) => ({
        aboutStage: clampAboutStage(state.aboutStage + direction),
      })),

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
      set((state) => {
        const isTargetSnappedToCard = PORTFOLIO_PROJECTS.some(
          (p) => Math.abs(p.arcAngleDeg - state.targetScrollDeg) < 0.01
        );
        const isMidSnapAnimation =
          isTargetSnappedToCard &&
          Math.abs(state.targetScrollDeg - state.currentScrollDeg) > 0.5;

        const referenceDeg = isMidSnapAnimation
          ? state.targetScrollDeg
          : state.currentScrollDeg;

        const currentIdx = getClosestProjectIndex(referenceDeg);
        const nextIdx = Math.max(
          0,
          Math.min(PORTFOLIO_PROJECTS.length - 1, currentIdx + direction)
        );

        return {
          targetScrollDeg: clampGalleryArc(
            PORTFOLIO_PROJECTS[nextIdx].arcAngleDeg
          ),
        };
      }),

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
        phase: !supported && state.phase === "intro" ? "about" : state.phase,
      })),
  };
}

const INITIAL_GALLERY_STATE: GalleryState = {
  phase: "intro",
  aboutStage: 0,
  transitionStage: "idle",
  transitionTarget: null,
  activeProjectId: null,
  lastActiveProjectId: "obra-03",
  hoveredProjectId: null,
  targetScrollDeg: -13,
  currentScrollDeg: -13,
  galleryDragMoved: false,
  pointerNormalized: { x: 0, y: 0 },
  pointerWorld: [0, 0, 10],
  pointerOnMask: false,
  sphereHovered: false,
  webglSupported: true,
};

type GlobalStoreHolder = typeof globalThis & {
  __eterPortfolioStore?: UseBoundStore<StoreApi<PortfolioStore>>;
};

function getOrCreatePortfolioStore(): UseBoundStore<StoreApi<PortfolioStore>> {
  const isBrowserDev =
    typeof window !== "undefined" && process.env.NODE_ENV !== "production";
  const holder = globalThis as GlobalStoreHolder;

  if (isBrowserDev && holder.__eterPortfolioStore) {
    const current = holder.__eterPortfolioStore.getState();
    holder.__eterPortfolioStore.setState({
      ...INITIAL_GALLERY_STATE,
      ...current,
      transitionStage: current.transitionStage ?? "idle",
      transitionTarget: current.transitionTarget ?? null,
      ...createPortfolioActions(holder.__eterPortfolioStore.setState),
    });
    return holder.__eterPortfolioStore;
  }

  const store = create<PortfolioStore>()((set) => ({
    ...INITIAL_GALLERY_STATE,
    ...createPortfolioActions(set),
  }));

  if (isBrowserDev) {
    holder.__eterPortfolioStore = store;
  }

  return store;
}

export const usePortfolioStore = getOrCreatePortfolioStore();
