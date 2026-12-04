"use client";

import { useEffect, useRef, useState } from "react";
import {
  PORTFOLIO_PROJECTS,
  type PortfolioProject,
} from "@/data/projects";
import { drawCyberClassicalArtwork } from "@/lib/artworkRenderer";
import { usePortfolioStore } from "@/store/usePortfolioStore";

type PreviewTab = "visual" | "telemetry" | "components";

function ProjectArtworkPreview({ project }: { project: PortfolioProject }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (project.image) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawCyberClassicalArtwork(
      ctx,
      project,
      0,
      0,
      canvas.width,
      canvas.height
    );
  }, [project]);

  if (project.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        id="detail-image"
        src={project.image}
        alt={project.title}
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <canvas
      id="detail-image"
      ref={canvasRef}
      width={960}
      height={720}
      aria-label={project.title}
      className="w-full h-full object-cover block"
    />
  );
}

export function ProjectDetailModal() {
  const activeProjectId = usePortfolioStore((state) => state.activeProjectId);
  const lastActiveProjectId = usePortfolioStore(
    (state) => state.lastActiveProjectId
  );
  const setActiveProject = usePortfolioStore((state) => state.setActiveProject);

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<PreviewTab>("visual");
  const containerRef = useRef<HTMLElement>(null);
  const expandTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  // Step 1 -> Step 2: Card elevates in Z axis first (240ms), then fluidly expands into fullscreen dedicated view
  useEffect(() => {
    if (expandTimerRef.current !== null) {
      window.clearTimeout(expandTimerRef.current);
      expandTimerRef.current = null;
    }

    if (!activeProjectId) {
      const collapseTimer = window.setTimeout(() => {
        setIsExpanded(false);
      }, 0);
      return () => {
        window.clearTimeout(collapseTimer);
      };
    }

    const delayMs = usePortfolioStore.getState().phase === "gallery" ? 240 : 30;
    expandTimerRef.current = window.setTimeout(() => {
      setActiveTab("visual");
      setIsExpanded(true);
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
      expandTimerRef.current = null;
    }, delayMs);

    return () => {
      if (expandTimerRef.current !== null) {
        window.clearTimeout(expandTimerRef.current);
        expandTimerRef.current = null;
      }
    };
  }, [activeProjectId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && usePortfolioStore.getState().activeProjectId) {
        setIsExpanded(false);
        if (closeTimerRef.current !== null) {
          window.clearTimeout(closeTimerRef.current);
        }
        closeTimerRef.current = window.setTimeout(() => {
          setActiveProject(null);
          closeTimerRef.current = null;
        }, 320);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [setActiveProject]);

  const displayedId = activeProjectId ?? lastActiveProjectId;
  const project =
    PORTFOLIO_PROJECTS.find((p) => p.id === displayedId) ??
    PORTFOLIO_PROJECTS[2];

  // Step 4: Fluid zoom-out contraction back to the 3D curved wall, then lower Z elevation
  const handleClose = () => {
    if (expandTimerRef.current !== null) {
      window.clearTimeout(expandTimerRef.current);
      expandTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    setIsExpanded(false);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveProject(null);
      closeTimerRef.current = null;
    }, 320);
  };

  const handleCycleProject = (direction: -1 | 1) => {
    const currentIndex = PORTFOLIO_PROJECTS.findIndex(
      (p) => p.id === project.id
    );
    const nextIndex =
      (currentIndex + direction + PORTFOLIO_PROJECTS.length) %
      PORTFOLIO_PROJECTS.length;
    const nextProject = PORTFOLIO_PROJECTS[nextIndex];
    setActiveTab("visual");
    setActiveProject(nextProject.id);
  };

  return (
    <section
      id="project-fullscreen-view"
      ref={containerRef}
      aria-label="Vista dedicada de proyecto"
      aria-hidden={!isExpanded}
      className={`fixed inset-0 z-50 bg-bg-alabaster text-ink-obsidian overflow-y-auto flex flex-col justify-between ${
        isExpanded
          ? "is-expanded opacity-100 pointer-events-auto"
          : "is-collapsed opacity-0 pointer-events-none"
      }`}
      style={{
        transform: isExpanded ? "translate3d(0, 0, 0) scale(1)" : "scale(0.36)",
        transition:
          "transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform, opacity",
      }}
    >
      {/* Top Navigation Bar: Regresar + Código de Obra + Tache (X) */}
      <header className="sticky top-0 z-20 bg-bg-alabaster border-b border-stone-travertine px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            id="btn-project-return-top"
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-2 px-4 py-2 bg-bg-alabaster text-ink-obsidian border border-stone-travertine rounded-none transition-colors duration-200 hover:border-ink-obsidian cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
          >
            <svg
              className="w-3.5 h-3.5 text-accent-terracotta"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
            >
              <path d="M10 3L5 8L10 13" />
            </svg>
            <span className="font-mono text-xs leading-4 uppercase tracking-wider">
              Regresar
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-2 border-l border-stone-travertine pl-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
            <span
              id="detail-eyebrow"
              className="font-mono text-xs leading-4 text-ink-obsidian uppercase tracking-wider"
            >
              OBRA {project.roman} · EXPEDIENTE TÉCNICO
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span
            id="detail-status-badge"
            className="hidden md:inline-block font-mono text-xs leading-4 text-ink-obsidian uppercase tabular-nums"
          >
            EJE Z: EXPANDIDO · 100%
          </span>

          {/* Corner Tache (X) Close Button */}
          <button
            id="btn-project-close-x"
            type="button"
            onClick={handleClose}
            aria-label="Cerrar proyecto y regresar al muro curvo 3D"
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
              <line x1="3" y1="3" x2="13" y2="13" />
              <line x1="13" y1="3" x2="3" y2="13" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Split Project Workspace (1:1 clone of eter_vista_de_proyecto.html) */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Columns: Interactive Project Preview & Component Inspector */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Interactive Preview Mode Tabs */}
          <div className="flex items-center justify-between border-b border-stone-travertine pb-2">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Modos de vista previa del proyecto"
            >
              <button
                type="button"
                data-preview-tab="visual"
                role="tab"
                aria-selected={activeTab === "visual"}
                onClick={() => setActiveTab("visual")}
                className={`preview-tab px-4 py-1 border font-mono text-xs leading-4 uppercase tracking-wider cursor-pointer transition-colors ${
                  activeTab === "visual"
                    ? "border-ink-obsidian bg-ink-obsidian text-bg-alabaster"
                    : "border-stone-travertine bg-bg-alabaster text-ink-obsidian hover:border-ink-obsidian"
                }`}
              >
                Vista Previa
              </button>
              <button
                type="button"
                data-preview-tab="telemetry"
                role="tab"
                aria-selected={activeTab === "telemetry"}
                onClick={() => setActiveTab("telemetry")}
                className={`preview-tab px-4 py-1 border font-mono text-xs leading-4 uppercase tracking-wider cursor-pointer transition-colors ${
                  activeTab === "telemetry"
                    ? "border-ink-obsidian bg-ink-obsidian text-bg-alabaster"
                    : "border-stone-travertine bg-bg-alabaster text-ink-obsidian hover:border-ink-obsidian"
                }`}
              >
                Telemetría
              </button>
              <button
                type="button"
                data-preview-tab="components"
                role="tab"
                aria-selected={activeTab === "components"}
                onClick={() => setActiveTab("components")}
                className={`preview-tab px-4 py-1 border font-mono text-xs leading-4 uppercase tracking-wider cursor-pointer transition-colors ${
                  activeTab === "components"
                    ? "border-ink-obsidian bg-ink-obsidian text-bg-alabaster"
                    : "border-stone-travertine bg-bg-alabaster text-ink-obsidian hover:border-ink-obsidian"
                }`}
              >
                Componentes
              </button>
            </div>
            <span
              id="detail-fig-caption"
              className="hidden sm:inline-block font-mono text-xs leading-4 text-ink-obsidian tabular-nums"
            >
              FIG. {project.roman}.A
            </span>
          </div>

          {/* Preview Panel 1: Visual Plate */}
          {activeTab === "visual" && (
            <div
              id="preview-panel-visual"
              className="border border-stone-travertine bg-bg-alabaster p-4 flex flex-col gap-4"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-travertine relative">
                <ProjectArtworkPreview project={project} />
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-stone-travertine">
                <span
                  id="detail-plate-legend"
                  className="font-mono text-xs leading-4 text-ink-obsidian"
                >
                  {project.telemetry.plateLegend}
                </span>
                <span
                  id="detail-fps-legend"
                  className="font-mono text-xs leading-4 text-ink-obsidian tabular-nums"
                >
                  {project.telemetry.fpsLegend}
                </span>
              </div>
            </div>
          )}

          {/* Preview Panel 2: Live Telemetry & Shader Metrics */}
          {activeTab === "telemetry" && (
            <div
              id="preview-panel-telemetry"
              className="border border-stone-travertine bg-bg-alabaster p-8 flex flex-col gap-6"
            >
              <div className="flex items-center justify-between border-b border-stone-travertine pb-2">
                <span className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
                  PERFIL DE RENDIMIENTO EN TIEMPO REAL
                </span>
                <span className="font-mono text-xs leading-4 text-ink-obsidian tabular-nums">
                  {project.telemetry.frameBudget}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="border border-stone-travertine p-4">
                  <span className="font-mono text-xs leading-4 text-ink-obsidian block mb-1">
                    DRAW CALLS
                  </span>
                  <span
                    id="metric-draws"
                    className="font-serif text-[28px] leading-[34px] font-semibold text-ink-obsidian tabular-nums"
                  >
                    {project.telemetry.drawCalls}
                  </span>
                </div>
                <div className="border border-stone-travertine p-4">
                  <span className="font-mono text-xs leading-4 text-ink-obsidian block mb-1">
                    INSTANCIAS
                  </span>
                  <span
                    id="metric-instances"
                    className="font-serif text-[28px] leading-[34px] font-semibold text-ink-obsidian tabular-nums"
                  >
                    {project.telemetry.instances}
                  </span>
                </div>
                <div className="border border-stone-travertine p-4">
                  <span className="font-mono text-xs leading-4 text-ink-obsidian block mb-1">
                    LATENCIA
                  </span>
                  <span
                    id="metric-latency"
                    className="font-serif text-[28px] leading-[34px] font-semibold text-ink-obsidian tabular-nums"
                  >
                    {project.telemetry.latency}
                  </span>
                </div>
              </div>
              <p
                id="detail-telemetry-note"
                className="font-sans text-sm leading-[22px] text-ink-obsidian text-pretty"
              >
                {project.telemetry.note}
              </p>
            </div>
          )}

          {/* Preview Panel 3: System Components Breakdown */}
          {activeTab === "components" && (
            <div
              id="preview-panel-components"
              className="border border-stone-travertine bg-bg-alabaster p-8 flex flex-col gap-4"
            >
              <div className="border-b border-stone-travertine pb-2">
                <span className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
                  MÓDULOS Y COMPONENTES DEL SISTEMA
                </span>
              </div>
              <ul id="detail-components-list" className="flex flex-col gap-2">
                {project.modules.map((mod) => (
                  <li
                    key={mod.code}
                    className="border border-stone-travertine p-4 flex items-baseline justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono text-xs leading-4 text-ink-obsidian block font-medium">
                        {mod.name}
                      </span>
                      <span className="font-sans text-sm leading-[22px] text-ink-obsidian">
                        {mod.desc}
                      </span>
                    </div>
                    <span className="font-mono text-xs leading-4 text-ink-obsidian tabular-nums shrink-0">
                      {mod.code}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right 5 Columns: Technical Description, Technologies & Legends */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="border-b border-ink-obsidian pb-6">
            <span
              id="detail-discipline"
              className="font-mono text-xs leading-4 text-ink-obsidian uppercase tracking-widest flex items-center gap-2 mb-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
              {project.discipline}
            </span>
            <h1
              id="detail-title"
              className="font-serif text-[32px] leading-[36px] md:text-[56px] md:leading-[60px] tracking-[-0.02em] font-medium text-ink-obsidian"
            >
              {project.title}
            </h1>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-mono text-xs leading-4 text-ink-obsidian uppercase tracking-wider">
              DESCRIPCIÓN TÉCNICA
            </h2>
            <p
              id="detail-summary"
              className="font-sans text-base leading-[26px] text-ink-obsidian text-pretty"
            >
              {project.summary}
            </p>
            <p
              id="detail-architecture"
              className="font-sans text-sm leading-[22px] text-ink-obsidian text-pretty"
            >
              {project.architecture}
            </p>
          </div>

          {/* Technologies Used */}
          <div className="border-t border-stone-travertine pt-4 flex flex-col gap-2">
            <h2 className="font-mono text-xs leading-4 text-ink-obsidian uppercase tracking-wider">
              TECNOLOGÍAS UTILIZADAS
            </h2>
            <div id="detail-tech-tags" className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-4 py-1 border border-stone-travertine bg-bg-alabaster font-mono text-xs leading-4 text-ink-obsidian uppercase"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Technical Legends & Metadata */}
          <dl className="grid grid-cols-2 gap-4 border-t border-b border-stone-travertine py-4">
            <div>
              <dt className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
                AÑO
              </dt>
              <dd
                id="detail-year"
                className="font-mono text-[13px] leading-[18px] font-medium text-ink-obsidian tabular-nums mt-1"
              >
                {project.year}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
                COORDENADAS
              </dt>
              <dd
                id="detail-coords"
                className="font-mono text-[13px] leading-[18px] font-medium text-ink-obsidian tabular-nums mt-1"
              >
                {project.coords}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
                ROL CURATORIAL
              </dt>
              <dd
                id="detail-role"
                className="font-mono text-xs leading-4 text-ink-obsidian mt-1"
              >
                {project.role}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
                LICENCIA / ESTADO
              </dt>
              <dd
                id="detail-status"
                className="font-mono text-xs leading-4 text-ink-obsidian mt-1"
              >
                {project.status}
              </dd>
            </div>
          </dl>

          {/* Primary Return & Sibling Project Switcher */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <button
              id="btn-project-return-bottom"
              type="button"
              onClick={handleClose}
              className="inline-flex items-center justify-center px-6 py-4 bg-ink-obsidian text-bg-alabaster border border-ink-obsidian rounded-none transition-colors duration-200 hover:bg-accent-terracotta hover:border-accent-terracotta cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
            >
              <span className="font-mono text-[13px] leading-[18px] font-medium uppercase tracking-wider">
                Regresar al Muro 3D
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                id="btn-detail-prev"
                type="button"
                onClick={() => handleCycleProject(-1)}
                aria-label="Proyecto anterior"
                className="w-11 h-11 inline-flex items-center justify-center border border-stone-travertine bg-bg-alabaster text-ink-obsidian hover:border-ink-obsidian hover:text-accent-terracotta cursor-pointer transition-colors"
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
                id="btn-detail-next"
                type="button"
                onClick={() => handleCycleProject(1)}
                aria-label="Proyecto siguiente"
                className="w-11 h-11 inline-flex items-center justify-center border border-stone-travertine bg-bg-alabaster text-ink-obsidian hover:border-ink-obsidian hover:text-accent-terracotta cursor-pointer transition-colors"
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
          </div>
        </div>
      </div>

      {/* Bottom Legend Footer */}
      <footer className="border-t border-stone-travertine px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <span className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
          ETER · EXPEDIENTE DE OBRA EN PANTALLA COMPLETA
        </span>
        <span className="font-mono text-xs leading-4 text-ink-obsidian uppercase">
          PULSA REGRESAR O ✕ PARA VOLVER AL MURO CURVO 3D
        </span>
      </footer>
    </section>
  );
}
