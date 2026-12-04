"use client";

import { useEffect } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function DimensionalTransition() {
  const transitionStage = usePortfolioStore((state) => state.transitionStage);
  const transitionTarget = usePortfolioStore((state) => state.transitionTarget);
  const setPhase = usePortfolioStore((state) => state.setPhase);
  const setTransitionStage = usePortfolioStore(
    (state) => state.setTransitionStage
  );

  useEffect(() => {
    if (transitionStage !== "folding" || !transitionTarget) return;

    // At peak 4D fold (420ms), swap the active 3D scene & HUD, then unfold into destination
    const swapTimer = window.setTimeout(() => {
      setPhase(transitionTarget);
      setTransitionStage("unfolding", transitionTarget);
    }, 420);

    return () => {
      window.clearTimeout(swapTimer);
    };
  }, [transitionStage, transitionTarget, setPhase, setTransitionStage]);

  useEffect(() => {
    if (transitionStage !== "unfolding") return;

    const finishTimer = window.setTimeout(() => {
      setTransitionStage("idle", null);
    }, 460);

    return () => {
      window.clearTimeout(finishTimer);
    };
  }, [transitionStage, setTransitionStage]);

  const isActive =
    transitionStage === "folding" || transitionStage === "unfolding";
  const enteringTesseract = transitionTarget === "about";

  const isPeak = transitionStage === "folding";
  const isUnfolding = transitionStage === "unfolding";

  return (
    <div
      id="dimensional-transition"
      aria-hidden="true"
      className={`fixed inset-0 z-[80] flex items-center justify-center overflow-hidden ${
        isActive ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Dimensional Shutter Plane (Obsidian when folding into 4D, Alabaster when returning to 3D) */}
      <div
        className={`absolute inset-0 transition-opacity duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          enteringTesseract ? "bg-ink-obsidian" : "bg-bg-alabaster"
        } ${isPeak ? "opacity-100" : "opacity-0"}`}
      />

      {/* Striated Interstellar Light Axes (Horizontal & Vertical Laser Strings) */}
      <div
        className={`absolute inset-x-0 h-px bg-accent-terracotta/70 transition-transform duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isPeak ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
        }`}
      />
      <div
        className={`absolute inset-y-0 w-px bg-accent-terracotta/70 transition-transform duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isPeak ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
        }`}
      />

      {/* 4D Projected Hypercube Wireframe Aperture */}
      <div
        style={{
          transform: isPeak
            ? "scale(1) rotate(0deg)"
            : isUnfolding
              ? "scale(2.35) rotate(12deg)"
              : "scale(0.18) rotate(-14deg)",
          opacity: isPeak ? 1 : 0,
          transition:
            "transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Outer 3D Cube Projection */}
          <rect
            x="20"
            y="20"
            width="200"
            height="200"
            stroke={enteringTesseract ? "#F8F7F4" : "#141413"}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {/* Mid-plane Striated Ring */}
          <rect
            x="48"
            y="48"
            width="144"
            height="144"
            stroke="#64748B"
            strokeOpacity="0.5"
            strokeWidth="0.75"
          />
          {/* Inner 4D W-Axis Hypercube Core */}
          <rect
            x="76"
            y="76"
            width="88"
            height="88"
            stroke="#C84B31"
            strokeWidth="1.25"
          />
          {/* 4D Vertex-to-Vertex Projection Struts */}
          <line
            x1="20"
            y1="20"
            x2="76"
            y2="76"
            stroke="#C84B31"
            strokeOpacity="0.75"
            strokeWidth="1"
          />
          <line
            x1="220"
            y1="20"
            x2="164"
            y2="76"
            stroke="#C84B31"
            strokeOpacity="0.75"
            strokeWidth="1"
          />
          <line
            x1="20"
            y1="220"
            x2="76"
            y2="164"
            stroke="#C84B31"
            strokeOpacity="0.75"
            strokeWidth="1"
          />
          <line
            x1="220"
            y1="220"
            x2="164"
            y2="164"
            stroke="#C84B31"
            strokeOpacity="0.75"
            strokeWidth="1"
          />
        </svg>

        <span
          className={`absolute font-mono text-[10px] tracking-[0.18em] uppercase px-2.5 py-1 border ${
            enteringTesseract
              ? "bg-ink-obsidian text-bg-alabaster border-accent-terracotta/70"
              : "bg-bg-alabaster text-ink-obsidian border-ink-obsidian/40"
          }`}
        >
          {enteringTesseract ? "TESERACTO // 4D" : "ARCHIVO // 3D"}
        </span>
      </div>
    </div>
  );
}
