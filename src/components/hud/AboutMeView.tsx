"use client";

import { useEffect, useRef, useState } from "react";
import {
  type AboutStageIndex,
  usePortfolioStore,
} from "@/store/usePortfolioStore";

const DIRECT_EMAIL = "archivo@eter.studio";

const STAGE_ITEMS: ReadonlyArray<{
  index: AboutStageIndex;
  shortNum: string;
  label: string;
  mobileLabel: string;
  depth: string;
  readout: string;
}> = [
  {
    index: 0,
    shortNum: "01",
    label: "01 · Identidad",
    mobileLabel: "Identidad",
    depth: "00m",
    readout: "00.0m",
  },
  {
    index: 1,
    shortNum: "02",
    label: "02 · Trayectoria",
    mobileLabel: "Trayect.",
    depth: "25m",
    readout: "25.0m",
  },
  {
    index: 2,
    shortNum: "03",
    label: "03 · Stack & Valor",
    mobileLabel: "Stack",
    depth: "50m",
    readout: "50.0m",
  },
  {
    index: 3,
    shortNum: "04",
    label: "04 · Contratación",
    mobileLabel: "Contacto",
    depth: "75m",
    readout: "75.0m",
  },
];

function formatConsoleTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `SYS.CLK // ${hh}:${mm}:${ss}`;
}

export function AboutMeView() {
  const phase = usePortfolioStore((state) => state.phase);
  const aboutStage = usePortfolioStore((state) => state.aboutStage);
  const webglSupported = usePortfolioStore((state) => state.webglSupported);
  const startDimensionalTransition = usePortfolioStore(
    (state) => state.startDimensionalTransition
  );
  const setAboutStage = usePortfolioStore((state) => state.setAboutStage);
  const stepAboutStage = usePortfolioStore((state) => state.stepAboutStage);

  const [isCvOpen, setIsCvOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [clockText, setClockText] = useState("SYS.CLK // 00:00:00");

  const lastWheelTimeRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Lock window scroll at 0 and run persistent console clock while inside 4D Tesseract
  useEffect(() => {
    if (phase !== "about") return;

    window.scrollTo(0, 0);
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const update = () => setClockText(formatConsoleTime(new Date()));
    const initTimer = window.setTimeout(update, 0);
    const intervalId = window.setInterval(update, 1000);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
    };
  }, [phase]);

  // Non-scrolling wheel, touch swipe, and keyboard Z-depth traversal across 00m -> 75m
  useEffect(() => {
    if (phase !== "about") return;

    const handleWheel = (event: WheelEvent) => {
      if (isCvOpen) return;
      event.preventDefault();

      const now = Date.now();
      if (now - lastWheelTimeRef.current < 420) return;

      const normalizedDeltaY =
        event.deltaMode === 1
          ? event.deltaY * 18
          : event.deltaMode === 2
            ? event.deltaY * 320
            : event.deltaY;

      if (Math.abs(normalizedDeltaY) > 16) {
        lastWheelTimeRef.current = now;
        stepAboutStage(normalizedDeltaY > 0 ? 1 : -1);
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (isCvOpen || event.touches.length !== 1) return;
      touchStartYRef.current = event.touches[0].clientY;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (
        isCvOpen ||
        touchStartYRef.current === null ||
        event.changedTouches.length === 0
      ) {
        return;
      }
      const dy = touchStartYRef.current - event.changedTouches[0].clientY;
      touchStartYRef.current = null;
      if (Math.abs(dy) > 34) {
        stepAboutStage(dy > 0 ? 1 : -1);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isCvOpen) {
        setIsCvOpen(false);
        return;
      }
      if (isCvOpen) return;
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        stepAboutStage(1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        stepAboutStage(-1);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [phase, isCvOpen, stepAboutStage]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (phase !== "about") {
    return null;
  }

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(DIRECT_EMAIL).catch(() => {});
    }
    setEmailCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  const getStagePanelClasses = (stageIdx: AboutStageIndex): string =>
    stageIdx === aboutStage
      ? "stage-panel relative opacity-100 pointer-events-auto translate-y-0 scale-100"
      : "stage-panel absolute inset-0 opacity-0 pointer-events-none translate-y-[14px] scale-[0.98]";

  return (
    <div
      id="phase-about"
      className="fixed inset-0 z-20 h-dvh w-full overflow-hidden text-bg-alabaster select-none selection:bg-accent-terracotta selection:text-bg-alabaster"
    >
      {/* Fallback obsidian backdrop if WebGL is unavailable */}
      {!webglSupported && (
        <div
          className="fixed inset-0 z-0 bg-ink-obsidian"
          aria-hidden="true"
        />
      )}

      {/* Dimensional Vignette Scrim (Subtle depth framing, no blur) */}
      <div
        className="fixed inset-0 z-10 pointer-events-none bg-gradient-to-b from-ink-obsidian/65 via-transparent to-ink-obsidian/75"
        aria-hidden="true"
      />

      {/* Compact Viewport-Locked Spatial HUD Shell (~80% refined scale) */}
      <div className="relative z-20 h-full w-full max-w-[1360px] mx-auto flex flex-col justify-between px-3.5 sm:px-7 py-3 sm:py-4">
        {/* =================================================================== */}
        {/* TOP HUD TELEMETRY BAR                                               */}
        {/* =================================================================== */}
        <header className="shrink-0 flex items-center justify-between gap-3 border-b border-stone-travertine/25 pb-2.5 sm:pb-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
              <span className="font-mono text-[11px] leading-4 font-medium text-bg-alabaster tracking-widest uppercase">
                ÉTER // ABOUT ME
              </span>
            </div>
            <span className="hidden md:inline-block w-px h-3.5 bg-stone-travertine/30" />
            <span className="hidden md:inline-block font-mono text-[10px] leading-4 text-stone-travertine uppercase tracking-wider">
              DIMENSIÓN 4D — TESERACTO
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-open-cv-top"
              type="button"
              data-cursor="action"
              onClick={() => setIsCvOpen(true)}
              className="inline-flex items-center justify-center px-2.5 sm:px-3.5 py-1 bg-bg-alabaster text-ink-obsidian border border-bg-alabaster rounded-none transition-colors duration-200 hover:bg-accent-terracotta hover:text-bg-alabaster hover:border-accent-terracotta cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
            >
              <span className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider">
                Descargar CV
              </span>
            </button>

            <button
              id="btn-back-3d"
              type="button"
              data-cursor="action"
              onClick={() => startDimensionalTransition("gallery")}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 bg-ink-obsidian/90 text-bg-alabaster border border-stone-travertine/40 rounded-none transition-colors duration-200 hover:border-bg-alabaster cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent-terracotta"
            >
              <svg
                className="w-3 h-3 text-accent-terracotta shrink-0"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <path d="M2 5C5.5 3 10.5 3 14 5V11C10.5 13 5.5 13 2 11V5Z" />
              </svg>
              <span className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider">
                Muro 3D
              </span>
            </button>
          </div>
        </header>

        {/* =================================================================== */}
        {/* MAIN 4D TRAVERSAL STAGE (Fits 100% inside viewport without scroll)  */}
        {/* =================================================================== */}
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-2.5 sm:gap-5 items-stretch lg:items-center justify-center py-2">
          {/* Left Dimensional Depth Rail (Compact 4-Stage Navigator) */}
          <aside
            aria-label="Navegación dimensional"
            className="shrink-0 lg:col-span-3 lg:max-w-[220px] grid grid-cols-4 lg:flex lg:flex-col gap-1.5"
          >
            <div className="hidden lg:flex items-center justify-between border-b border-stone-travertine/25 pb-1 mb-0.5">
              <span className="font-mono text-[10px] leading-4 text-stone-travertine uppercase tracking-wider">
                EJE Z · PROFUNDIDAD
              </span>
              <span
                id="hud-depth-readout"
                className="font-mono text-[10px] leading-4 text-bg-alabaster tabular-nums"
              >
                Z: {STAGE_ITEMS[aboutStage].readout}
              </span>
            </div>

            {STAGE_ITEMS.map((item) => {
              const isActive = aboutStage === item.index;
              return (
                <button
                  key={item.index}
                  type="button"
                  data-cursor="action"
                  data-stage-btn={item.index}
                  onClick={() => setAboutStage(item.index)}
                  className={`stage-nav-btn text-left px-2 sm:px-3 py-1.5 border flex items-center justify-between gap-1.5 transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "border-accent-terracotta bg-ink-obsidian/90 text-bg-alabaster"
                      : "border-stone-travertine/25 bg-ink-obsidian/70 text-stone-travertine hover:border-stone-travertine hover:text-bg-alabaster"
                  }`}
                >
                  <span className="hidden sm:inline font-mono text-[10px] lg:text-[11px] leading-4 uppercase tracking-wider truncate">
                    {item.label}
                  </span>
                  <span className="sm:hidden font-mono text-[10px] leading-3.5 uppercase tracking-tight truncate">
                    {item.shortNum}·{item.mobileLabel}
                  </span>
                  <span className="hidden sm:inline font-mono text-[10px] leading-4 tabular-nums shrink-0">
                    {item.depth}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Center Dimensional Content Reveal Container (80% compact scale exposing 3D Hypercube) */}
          <section
            aria-live="polite"
            className="lg:col-span-9 relative flex items-center"
          >
            {/* STAGE 0: IDENTIDAD & PROPUESTA DE VALOR */}
            <article
              id="stage-0"
              data-stage="0"
              data-active={aboutStage === 0 ? "true" : "false"}
              className={`${getStagePanelClasses(0)} w-full max-w-[560px] bg-ink-obsidian/85 border border-stone-travertine/30 p-4 sm:p-5 lg:p-6 flex flex-col gap-3 sm:gap-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-travertine/25 pb-2">
                <span className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
                  DIMENSIÓN 01 · IDENTIDAD &amp; ORIGEN
                </span>
                <span className="font-mono text-[10px] leading-4 text-stone-travertine uppercase">
                  MÉXICO · REMOTO GLOBAL
                </span>
              </div>

              <h1 className="font-serif text-[26px] leading-[30px] sm:text-[36px] sm:leading-[40px] lg:text-[44px] lg:leading-[48px] tracking-[-0.02em] font-medium text-bg-alabaster text-balance">
                Senior Frontend &amp; Creative Technologist
              </h1>

              <p className="font-sans text-xs sm:text-[13px] leading-[19px] sm:leading-[21px] text-stone-travertine text-pretty select-text">
                Desarrollo productos digitales de alto rendimiento donde la
                ingeniería frontend rigurosa (TypeScript, React, Next.js)
                converge con gráficos 3D en tiempo real (WebGL, WebGPU, GLSL).
                Más de 5 años transformando ideas complejas en interfaces
                memorables y escalables.
              </p>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 border-t border-stone-travertine/25 pt-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[9px] sm:text-[10px] leading-3.5 text-stone-travertine uppercase">
                    EXPERIENCIA
                  </span>
                  <span className="font-sans text-xs sm:text-sm leading-5 font-medium text-bg-alabaster">
                    +5 Años Prod.
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[9px] sm:text-[10px] leading-3.5 text-stone-travertine uppercase">
                    ESPECIALIDAD
                  </span>
                  <span className="font-sans text-xs sm:text-sm leading-5 font-medium text-bg-alabaster">
                    WebGL · UI
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[9px] sm:text-[10px] leading-3.5 text-stone-travertine uppercase">
                    DISPONIBILIDAD
                  </span>
                  <span className="font-sans text-xs sm:text-sm leading-5 font-medium text-bg-alabaster">
                    Inmediata
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-stone-travertine/25">
                <button
                  type="button"
                  data-cursor="action"
                  data-advance-stage="1"
                  onClick={() => setAboutStage(1)}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 bg-bg-alabaster text-ink-obsidian border border-bg-alabaster hover:bg-accent-terracotta hover:text-bg-alabaster hover:border-accent-terracotta transition-colors duration-200 cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] leading-4 font-medium uppercase tracking-wider">
                    Adentrarse en Trayectoria →
                  </span>
                </button>
                <span className="font-mono text-[10px] leading-4 text-stone-travertine uppercase">
                  INGLÉS C1 · ESPAÑOL NATIVO
                </span>
              </div>
            </article>

            {/* STAGE 1: TRAYECTORIA PROFESIONAL */}
            <article
              id="stage-1"
              data-stage="1"
              data-active={aboutStage === 1 ? "true" : "false"}
              className={`${getStagePanelClasses(1)} w-full max-w-[560px] bg-ink-obsidian/85 border border-stone-travertine/30 p-4 sm:p-5 lg:p-6 flex flex-col gap-2.5 sm:gap-3.5`}
            >
              <div className="flex items-center justify-between border-b border-stone-travertine/25 pb-2">
                <span className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
                  DIMENSIÓN 02 · TRAYECTORIA COMPROBADA
                </span>
                <span className="font-mono text-[10px] leading-4 text-stone-travertine tabular-nums">
                  2021 — 2026
                </span>
              </div>

              <h2 className="font-serif text-[22px] leading-[26px] sm:text-[30px] sm:leading-[34px] tracking-[-0.015em] font-medium text-bg-alabaster">
                Impacto técnico en producción
              </h2>

              <div className="flex flex-col border-t border-stone-travertine/25">
                <div className="py-2 sm:py-2.5 border-b border-stone-travertine/25 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-sans text-xs sm:text-sm leading-5 font-medium text-bg-alabaster">
                      Estudio Éter — Lead Creative Technologist
                    </span>
                    <span className="font-mono text-[10px] leading-4 text-stone-travertine tabular-nums shrink-0">
                      2024—2026
                    </span>
                  </div>
                  <p className="font-sans text-[11px] sm:text-xs leading-[17px] sm:leading-[19px] text-stone-travertine">
                    Dirección de arquitectura frontend y motores WebGL/WebGPU
                    interactivos a 60 FPS para marcas globales y visualización.
                  </p>
                </div>

                <div className="py-2 sm:py-2.5 border-b border-stone-travertine/25 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-sans text-xs sm:text-sm leading-5 font-medium text-bg-alabaster">
                      Helios Lab — Senior Graphics &amp; UI Engineer
                    </span>
                    <span className="font-mono text-[10px] leading-4 text-stone-travertine tabular-nums shrink-0">
                      2022—2024
                    </span>
                  </div>
                  <p className="font-sans text-[11px] sm:text-xs leading-[17px] sm:leading-[19px] text-stone-travertine">
                    Shaders GLSL personalizados y telemetría en tiempo real,
                    reduciendo tiempos de carga en un 42%.
                  </p>
                </div>

                <div className="py-2 sm:py-2.5 border-b border-stone-travertine/25 flex flex-col gap-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-sans text-xs sm:text-sm leading-5 font-medium text-bg-alabaster">
                      Ágora Digital — Frontend Architect
                    </span>
                    <span className="font-mono text-[10px] leading-4 text-stone-travertine tabular-nums shrink-0">
                      2021—2022
                    </span>
                  </div>
                  <p className="font-sans text-[11px] sm:text-xs leading-[17px] sm:leading-[19px] text-stone-travertine">
                    Aplicaciones SaaS escalables con TypeScript, Next.js y
                    sistemas de diseño accesibles multi-producto.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  data-cursor="action"
                  data-advance-stage="0"
                  onClick={() => setAboutStage(0)}
                  className="px-3 py-1 border border-stone-travertine/40 text-bg-alabaster hover:border-bg-alabaster transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider">
                    ← Volver
                  </span>
                </button>
                <button
                  type="button"
                  data-cursor="action"
                  data-advance-stage="2"
                  onClick={() => setAboutStage(2)}
                  className="px-4 sm:px-5 py-1.5 bg-bg-alabaster text-ink-obsidian border border-bg-alabaster hover:bg-accent-terracotta hover:text-bg-alabaster hover:border-accent-terracotta transition-colors duration-200 cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] leading-4 font-medium uppercase tracking-wider">
                    Explorar Stack →
                  </span>
                </button>
              </div>
            </article>

            {/* STAGE 2: STACK & CAPACIDADES */}
            <article
              id="stage-2"
              data-stage="2"
              data-active={aboutStage === 2 ? "true" : "false"}
              className={`${getStagePanelClasses(2)} w-full max-w-[560px] bg-ink-obsidian/85 border border-stone-travertine/30 p-4 sm:p-5 lg:p-6 flex flex-col gap-3 sm:gap-3.5`}
            >
              <div className="flex items-center justify-between border-b border-stone-travertine/25 pb-2">
                <span className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
                  DIMENSIÓN 03 · STACK &amp; CAPACIDADES
                </span>
                <span className="hidden sm:inline font-mono text-[10px] leading-4 text-stone-travertine uppercase">
                  ARQUITECTURA FULL-STACK UI
                </span>
              </div>

              <h2 className="font-serif text-[22px] leading-[26px] sm:text-[30px] sm:leading-[34px] tracking-[-0.015em] font-medium text-bg-alabaster">
                Lo que aporto a tu equipo o proyecto
              </h2>

              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className="border border-stone-travertine/25 p-2.5 sm:p-3 flex flex-col gap-1">
                  <span className="font-mono text-[10px] leading-3.5 text-bg-alabaster uppercase border-b border-stone-travertine/25 pb-1">
                    01 · 3D &amp; SHADERS
                  </span>
                  <p className="font-sans text-[11px] sm:text-xs leading-[16px] sm:leading-[18px] text-stone-travertine">
                    Three.js, WebGPU, GLSL, SDFs y optimización de draw calls.
                  </p>
                </div>
                <div className="border border-stone-travertine/25 p-2.5 sm:p-3 flex flex-col gap-1">
                  <span className="font-mono text-[10px] leading-3.5 text-bg-alabaster uppercase border-b border-stone-travertine/25 pb-1">
                    02 · FRONTEND
                  </span>
                  <p className="font-sans text-[11px] sm:text-xs leading-[16px] sm:leading-[18px] text-stone-travertine">
                    TypeScript estricto, React, Next.js, Tailwind y Web Vitals
                    99+.
                  </p>
                </div>
                <div className="border border-stone-travertine/25 p-2.5 sm:p-3 flex flex-col gap-1">
                  <span className="font-mono text-[10px] leading-3.5 text-bg-alabaster uppercase border-b border-stone-travertine/25 pb-1">
                    03 · DESIGN SYSTEMS
                  </span>
                  <p className="font-sans text-[11px] sm:text-xs leading-[16px] sm:leading-[18px] text-stone-travertine">
                    Tokens semánticos, componentes accesibles y puente
                    diseño-código.
                  </p>
                </div>
                <div className="border border-stone-travertine/25 p-2.5 sm:p-3 flex flex-col gap-1">
                  <span className="font-mono text-[10px] leading-3.5 text-bg-alabaster uppercase border-b border-stone-travertine/25 pb-1">
                    04 · PROTOTIPADO
                  </span>
                  <p className="font-sans text-[11px] sm:text-xs leading-[16px] sm:leading-[18px] text-stone-travertine">
                    De concepto a MVP interactivo de alta fidelidad en días.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  data-cursor="action"
                  data-advance-stage="1"
                  onClick={() => setAboutStage(1)}
                  className="px-3 py-1 border border-stone-travertine/40 text-bg-alabaster hover:border-bg-alabaster transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider">
                    ← Trayectoria
                  </span>
                </button>
                <button
                  type="button"
                  data-cursor="action"
                  data-advance-stage="3"
                  onClick={() => setAboutStage(3)}
                  className="px-4 sm:px-5 py-1.5 bg-bg-alabaster text-ink-obsidian border border-bg-alabaster hover:bg-accent-terracotta hover:text-bg-alabaster hover:border-accent-terracotta transition-colors duration-200 cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] leading-4 font-medium uppercase tracking-wider">
                    Contratación &amp; Contacto →
                  </span>
                </button>
              </div>
            </article>

            {/* STAGE 3: CONTRATACIÓN & CONTACTO DIRECTO */}
            <article
              id="stage-3"
              data-stage="3"
              data-active={aboutStage === 3 ? "true" : "false"}
              className={`${getStagePanelClasses(3)} w-full max-w-[560px] bg-ink-obsidian/85 border border-stone-travertine/30 p-4 sm:p-5 lg:p-6 flex flex-col gap-3 sm:gap-4`}
            >
              <div className="flex items-center justify-between border-b border-stone-travertine/25 pb-2">
                <span className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
                  DIMENSIÓN 04 · NÚCLEO DE CONTACTO
                </span>
                <span className="font-mono text-[10px] leading-4 text-stone-travertine uppercase">
                  RESPUESTA &lt; 24H
                </span>
              </div>

              <h2 className="font-serif text-[24px] leading-[28px] sm:text-[32px] sm:leading-[36px] tracking-[-0.015em] font-medium text-bg-alabaster">
                Construyamos algo extraordinario
              </h2>

              <p className="font-sans text-xs sm:text-[13px] leading-[19px] sm:leading-[21px] text-stone-travertine text-pretty">
                Abierto a posiciones Senior Frontend / Creative Technologist
                (remoto internacional) y consultoría técnica para productos web
                de alta exigencia visual.
              </p>

              <div className="border border-stone-travertine/30 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-[10px] leading-3.5 text-stone-travertine uppercase">
                    CORREO DIRECTO
                  </span>
                  <span className="font-sans text-sm sm:text-base leading-5 font-medium text-bg-alabaster select-all">
                    {DIRECT_EMAIL}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    id="btn-copy-email"
                    type="button"
                    data-cursor="action"
                    onClick={handleCopyEmail}
                    className="px-3 py-1.5 border border-stone-travertine/40 text-bg-alabaster hover:border-bg-alabaster transition-colors duration-200 cursor-pointer"
                  >
                    <span
                      id="copy-email-label"
                      className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider"
                    >
                      {emailCopied ? "Correo copiado" : "Copiar correo"}
                    </span>
                  </button>
                  <button
                    id="btn-open-cv-stage"
                    type="button"
                    data-cursor="action"
                    onClick={() => setIsCvOpen(true)}
                    className="px-4 py-1.5 bg-bg-alabaster text-ink-obsidian border border-bg-alabaster hover:bg-accent-terracotta hover:text-bg-alabaster hover:border-accent-terracotta transition-colors duration-200 cursor-pointer"
                  >
                    <span className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider">
                      Ver CV
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-travertine/25">
                <div className="flex items-center gap-4 sm:gap-5">
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase hover:text-accent-terracotta transition-colors"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase hover:text-accent-terracotta transition-colors"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="link"
                    className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster uppercase hover:text-accent-terracotta transition-colors"
                  >
                    X / Twitter ↗
                  </a>
                </div>
                <button
                  type="button"
                  data-cursor="action"
                  data-advance-stage="0"
                  onClick={() => setAboutStage(0)}
                  className="px-3 py-1 border border-stone-travertine/40 text-bg-alabaster hover:border-bg-alabaster transition-colors cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] leading-4 uppercase tracking-wider">
                    Inicio ↑
                  </span>
                </button>
              </div>
            </article>
          </section>
        </div>

        {/* =================================================================== */}
        {/* BOTTOM HUD BAR (Persistent Console Clock + Traversal Hint)          */}
        {/* =================================================================== */}
        <footer className="shrink-0 flex items-center justify-between gap-3 border-t border-stone-travertine/25 pt-2.5 sm:pt-3">
          <div className="flex items-center gap-2 border-l border-b border-bg-alabaster pl-3 pr-2 pb-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
            <span
              id="console-clock-time"
              className="font-mono text-[10px] sm:text-[11px] leading-4 text-bg-alabaster tabular-nums tracking-wider"
            >
              {clockText}
            </span>
          </div>

          <span className="hidden sm:inline font-mono text-[10px] leading-4 text-stone-travertine uppercase tracking-wider">
            SCROLL PARA AVANZAR EN EL TESERACTO · MOUSE PARA PARALAJE 4D
          </span>
          <span className="sm:hidden font-mono text-[10px] leading-4 text-stone-travertine uppercase tracking-wider">
            DESLIZA · Z: {STAGE_ITEMS[aboutStage].readout}
          </span>
        </footer>
      </div>

      {/* =================================================================== */}
      {/* CV SUMMARY MODAL                                                    */}
      {/* =================================================================== */}
      {isCvOpen && (
        <div
          id="cv-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsCvOpen(false);
          }}
          className="fixed inset-0 z-50 bg-ink-obsidian/85 flex items-center justify-center p-4"
        >
          <div className="bg-ink-obsidian text-bg-alabaster border border-stone-travertine/40 rounded-none p-5 sm:p-7 max-w-lg w-[92vw]">
            <header className="flex items-start justify-between border-b border-stone-travertine/25 pb-3 mb-4">
              <div>
                <span className="font-mono text-[10px] leading-4 text-stone-travertine uppercase tracking-wider block mb-1">
                  CURRÍCULUM VITAE · 2026
                </span>
                <h2
                  id="cv-dialog-title"
                  className="font-serif text-[24px] leading-[28px] sm:text-[32px] sm:leading-[36px] text-bg-alabaster"
                >
                  ÉTER — Senior Frontend &amp; WebGL
                </h2>
              </div>
              <button
                id="btn-close-cv"
                type="button"
                data-cursor="action"
                onClick={() => setIsCvOpen(false)}
                aria-label="Cerrar resumen de CV"
                className="w-9 h-9 inline-flex items-center justify-center border border-stone-travertine/30 text-bg-alabaster hover:border-bg-alabaster transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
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
            </header>

            <div className="flex flex-col gap-3 mb-5">
              <p className="font-sans text-xs sm:text-[13px] leading-[20px] text-stone-travertine text-pretty">
                +5 años diseñando y programando aplicaciones web escalables,
                experiencias espaciales WebGL/WebGPU y sistemas de diseño de
                alta precisión.
              </p>
              <div className="border border-stone-travertine/25 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span className="font-mono text-[11px] leading-4 text-bg-alabaster">
                  ETER_CV_2026_DEV.PDF · 420 KB
                </span>
                <span className="font-mono text-[10px] leading-4 text-stone-travertine uppercase">
                  DISPONIBLE PARA DESCARGA
                </span>
              </div>
            </div>

            <footer className="flex items-center justify-between border-t border-stone-travertine/25 pt-3">
              <span className="font-mono text-[11px] leading-4 text-stone-travertine">
                {DIRECT_EMAIL}
              </span>
              <button
                id="btn-cv-confirm"
                type="button"
                data-cursor="action"
                onClick={() => setIsCvOpen(false)}
                className="px-5 py-1.5 bg-bg-alabaster text-ink-obsidian border border-bg-alabaster hover:bg-accent-terracotta hover:text-bg-alabaster hover:border-accent-terracotta transition-colors duration-200 cursor-pointer"
              >
                <span className="font-mono text-[11px] leading-4 uppercase tracking-wider">
                  Cerrar
                </span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
