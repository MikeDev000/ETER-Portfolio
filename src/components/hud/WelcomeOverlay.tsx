"use client";

import { useEffect, useState } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const WELCOME_MESSAGE =
  "Bienvenido a ETER. Toca la esfera para ingresar al archivo espacial.";

export function WelcomeOverlay() {
  const phase = usePortfolioStore((state) => state.phase);
  const setPhase = usePortfolioStore((state) => state.setPhase);
  const setSphereHovered = usePortfolioStore((state) => state.setSphereHovered);
  const [typedText, setTypedText] = useState("");

  useEffect(() => {
    if (phase !== "intro") return;

    let currentIndex = 0;
    const timeoutIds: number[] = [];

    const startTimer = window.setTimeout(() => {
      const step = () => {
        if (currentIndex <= WELCOME_MESSAGE.length) {
          setTypedText(WELCOME_MESSAGE.slice(0, currentIndex));
          currentIndex += 1;
          const id = window.setTimeout(step, 26);
          timeoutIds.push(id);
        }
      };
      step();
    }, 220);

    return () => {
      window.clearTimeout(startTimer);
      timeoutIds.forEach((id) => window.clearTimeout(id));
    };
  }, [phase]);

  if (phase !== "intro") {
    return null;
  }

  return (
    <div className="relative z-20 min-h-screen w-full flex flex-col justify-between items-center pointer-events-none select-none">
      {/* Minimalist Top HUD (100% matched to eter_lobby_del_anfitri_n_ia/code.html) */}
      <header className="relative z-30 w-full px-8 pt-6 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-bg-alabaster pr-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
          <span className="font-mono text-[13px] leading-[18px] tracking-widest font-medium text-ink-obsidian uppercase">
            ÉTER
          </span>
        </div>
        <div className="pointer-events-auto bg-bg-alabaster pl-2">
          <span className="font-mono text-xs leading-4 tracking-[0.6px] text-ink-obsidian tabular-nums">
            01
          </span>
        </div>
      </header>

      {/* Lower Center: 3D Floating Particle EntrySphere Hit-Target + Single Quiet Kinetic AI Line */}
      <div className="relative z-20 flex flex-col items-center gap-6 w-full max-w-xl px-8 pb-8 mb-4">
        <button
          id="btn-enter-gallery"
          type="button"
          onClick={() => setPhase("gallery")}
          onMouseEnter={() => setSphereHovered(true)}
          onMouseLeave={() => setSphereHovered(false)}
          aria-label="Ingresar a la galería espacial"
          className="pointer-events-auto group relative w-20 h-20 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent-terracotta"
        >
          <span className="sr-only">Ingresar a la galería espacial</span>
        </button>

        {/* Clean Kinetic AI Welcome Line (No heavy box, pure alabaster ground) */}
        <p className="pointer-events-auto font-mono text-xs leading-4 text-ink-obsidian text-center bg-bg-alabaster px-4 py-1 min-h-[24px] tracking-wide flex items-center justify-center gap-1">
          <span
            id="ai-kinetic-speech"
            className="bg-bg-alabaster text-ink-obsidian"
          >
            {typedText}
          </span>
          <span
            className="ai-caret inline-block w-1.5 h-3 bg-ink-obsidian"
            aria-hidden="true"
          />
        </p>
      </div>
    </div>
  );
}
