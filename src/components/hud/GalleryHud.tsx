"use client";

import {
  GALLERY_ARC_STEP_DEG,
  PORTFOLIO_PROJECTS,
} from "@/data/projects";
import {
  MAX_GALLERY_ARC_DEG,
  usePortfolioStore,
} from "@/store/usePortfolioStore";

export function GalleryHud() {
  const phase = usePortfolioStore((state) => state.phase);
  const currentScrollDeg = usePortfolioStore((state) => state.currentScrollDeg);
  const activeProjectId = usePortfolioStore((state) => state.activeProjectId);
  const setPhase = usePortfolioStore((state) => state.setPhase);
  const startDimensionalTransition = usePortfolioStore(
    (state) => state.startDimensionalTransition
  );
  const stepGallery = usePortfolioStore((state) => state.stepGallery);

  if (phase !== "gallery") {
    return null;
  }

  const closestIdx = Math.max(
    0,
    Math.min(
      PORTFOLIO_PROJECTS.length - 1,
      Math.round(
        (currentScrollDeg + MAX_GALLERY_ARC_DEG) / GALLERY_ARC_STEP_DEG
      )
    )
  );
  const activeWork = PORTFOLIO_PROJECTS[closestIdx];

  const normalizedProgress =
    (currentScrollDeg + MAX_GALLERY_ARC_DEG) /
    (MAX_GALLERY_ARC_DEG * 2 || 1);
  const indicatorTravelPx = normalizedProgress * 132;

  return (
    <>
      {/* Corner HUD Telemetry Frame (Persistent across Gallery & Editorial) */}
      <header
        id="global-hud-header"
        className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-4 sm:px-8 pt-6 flex items-start justify-between"
      >
        {/* Top-Left HUD Corner */}
        <div className="pointer-events-auto bg-bg-alabaster flex items-start gap-4 border-l border-t border-ink-obsidian pl-4 pr-2 pt-2 pb-1">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
              <span className="font-mono text-[13px] leading-[18px] tracking-widest font-medium text-ink-obsidian uppercase">
                ARCHIVO
              </span>
            </div>
            <span
              id="hud-phase-label"
              className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian uppercase tabular-nums"
            >
              Mis Proyectos
            </span>
          </div>
        </div>

        {/* Top-Right HUD Corner: Telemetry + Dual Experience Switch */}
        <div className="pointer-events-auto bg-bg-alabaster flex items-center gap-4 border-r border-t border-ink-obsidian pr-4 pl-2 pt-2 pb-1">
          <div className="hidden md:flex flex-col items-end gap-1 pr-3 border-r border-stone-travertine">
            <span
              id="hud-coords"
              className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian tabular-nums"
            >
              {activeWork.coords}
            </span>
          </div>

          <div id="hud-mode-controls" className="flex items-center gap-2">
            <button
              id="btn-back-lobby"
              type="button"
              onClick={() => setPhase("intro")}
              title="Volver al Lobby IA"
              aria-label="Volver al Lobby IA"
              className="inline-flex items-center justify-center w-11 h-11 bg-bg-alabaster text-ink-obsidian border border-stone-travertine rounded-none transition-colors duration-200 hover:border-ink-obsidian hover:text-accent-terracotta cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="4.5" />
                <circle cx="8" cy="8" r="1.2" fill="currentColor" />
              </svg>
            </button>

            <button
              id="btn-toggle-view"
              type="button"
              onClick={() => startDimensionalTransition("about")}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-bg-alabaster text-ink-obsidian border border-stone-travertine rounded-none transition-colors duration-200 hover:border-ink-obsidian cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
            >
              <svg
                id="toggle-view-icon"
                className="w-3.5 h-3.5 text-accent-terracotta"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <rect x="2.5" y="2.5" width="11" height="11" />
                <rect x="5.5" y="5.5" width="5" height="5" />
              </svg>
              <span
                id="toggle-view-text"
                className="font-mono text-xs leading-4 tracking-wider uppercase"
              >
                Acerca de mí
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Gallery Curatorial Overlay (Only visible in Phase 2: Gallery) */}
      {phase === "gallery" && (
        <div
          id="phase-gallery"
          aria-label="Muro Panorámico Curvo 3D"
          className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none select-none"
        >
          {/* Center Header */}
          <div className="relative pt-20 px-4 sm:px-8 flex items-baseline justify-end max-w-6xl mx-auto w-full">
            <div className="absolute left-1/2 top-20 -translate-x-1/2 flex flex-col items-center text-center">
              <span
                id="gallery-active-counter"
                className="font-mono text-xs sm:text-[13px] leading-[18px] tracking-[0.8px] font-medium text-ink-obsidian tabular-nums whitespace-nowrap"
              >
                OBRA {activeWork.roman} / VI
              </span>
            </div>
            <div className="flex flex-col items-end text-right">
              <span className="hidden sm:block font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian">
                ARRASTRAR · RUEDA · CLIC PARA ELEVAR
              </span>
            </div>
          </div>

          {/* Minimalist Lateral Controls (< and >) + Bottom Telemetry */}
          <div className="px-4 sm:px-8 pb-8 flex items-center justify-between max-w-6xl mx-auto w-full">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                id="btn-prev-work"
                type="button"
                onClick={() => stepGallery(-1)}
                aria-label="Desplazar muro a la obra anterior"
                className="inline-flex items-center justify-center w-11 h-11 bg-bg-alabaster text-ink-obsidian border border-stone-travertine rounded-none transition-colors duration-200 hover:border-ink-obsidian hover:text-accent-terracotta cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  aria-hidden="true"
                >
                  <path d="M10 3L5 8L10 13" />
                </svg>
              </button>

              <button
                id="btn-next-work"
                type="button"
                onClick={() => stepGallery(1)}
                aria-label="Desplazar muro a la obra siguiente"
                className="inline-flex items-center justify-center w-11 h-11 bg-bg-alabaster text-ink-obsidian border border-stone-travertine rounded-none transition-colors duration-200 hover:border-ink-obsidian hover:text-accent-terracotta cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  aria-hidden="true"
                >
                  <path d="M6 3L11 8L6 13" />
                </svg>
              </button>
            </div>

            {/* Subtle Arc Progress Indicator */}
            <div className="absolute left-1/2 bottom-8 -translate-x-1/2 flex items-center gap-2 sm:gap-4 bg-bg-alabaster/90 px-2.5 sm:px-3 py-1 whitespace-nowrap">
              <span className="hidden sm:inline font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian uppercase">
                {activeProjectId ? "EJE Z: ELEVADO" : "EJE Z: REPOSO"}
              </span>
              <div className="w-24 sm:w-40 h-px bg-stone-travertine relative">
                <div
                  id="gallery-arc-indicator"
                  className="absolute top-0 left-0 h-px bg-accent-terracotta transition-transform duration-150"
                  style={{
                    width: "28px",
                    transform: `translateX(${indicatorTravelPx.toFixed(1)}px)`,
                  }}
                />
              </div>
              <span
                id="gallery-angle-readout"
                className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian tabular-nums"
              >
                {currentScrollDeg.toFixed(1)}°
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
