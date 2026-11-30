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
  const stepGallery = usePortfolioStore((state) => state.stepGallery);

  if (phase === "intro") {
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
                ETER // ARCHIVO
              </span>
            </div>
            <span
              id="hud-phase-label"
              className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian uppercase tabular-nums"
            >
              {phase === "gallery"
                ? "FASE 02 · MURO PANORÁMICO 3D"
                : "FASE 03 · VISTA EDITORIAL PLANA"}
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
            <span
              id="hud-telemetry"
              className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian tabular-nums"
            >
              6 OBRAS · ARCO 130°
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
              onClick={() =>
                setPhase(phase === "gallery" ? "editorial" : "gallery")
              }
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
                <rect x="2" y="2" width="12" height="12" />
                <line x1="2" y1="6" x2="14" y2="6" />
              </svg>
              <span
                id="toggle-view-text"
                className="font-mono text-xs leading-4 tracking-wider uppercase"
              >
                {phase === "gallery" ? "Vista Editorial" : "Muro Espacial 3D"}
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
          className="relative z-20 min-h-screen w-full flex flex-col justify-between pointer-events-none select-none"
        >
          {/* Center Curatorial Header */}
          <div className="pt-24 px-4 sm:px-8 flex items-baseline justify-between max-w-6xl mx-auto w-full">
            <div>
              <span className="font-mono text-xs leading-4 tracking-widest text-ink-obsidian uppercase flex items-center gap-2 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
                CURADURÍA ESPACIAL · ADR-01
              </span>
              <h1 className="font-serif text-[28px] leading-[32px] md:text-[40px] md:leading-[44px] tracking-[-0.015em] font-medium text-ink-obsidian">
                Obras Selectas (I — VI)
              </h1>
            </div>
            <div className="hidden sm:flex flex-col items-end">
              <span
                id="gallery-active-counter"
                className="font-mono text-[13px] leading-[18px] tracking-[0.8px] font-medium text-ink-obsidian tabular-nums"
              >
                OBRA {activeWork.roman} / VI
              </span>
              <span className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian">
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
            <div className="hidden md:flex items-center gap-4 bg-bg-alabaster/90 px-3 py-1">
              <span className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian uppercase">
                {activeProjectId ? "EJE Z: ELEVADO" : "EJE Z: REPOSO"}
              </span>
              <div className="w-40 h-px bg-stone-travertine relative">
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

            <div className="text-right bg-bg-alabaster/90 px-2 py-1">
              <span className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian">
                CLIC EN OBRA · INSPECCIÓN
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
