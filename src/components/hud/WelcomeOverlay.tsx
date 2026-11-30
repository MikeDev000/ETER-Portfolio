"use client";

import { useEffect, useState } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const WELCOME_MESSAGE =
  "Bienvenido a ÉTER. Toca la esfera para ingresar a la galería.";

export function WelcomeOverlay() {
  const phase = usePortfolioStore((state) => state.phase);
  const setPhase = usePortfolioStore((state) => state.setPhase);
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
          const id = window.setTimeout(step, 24);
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

  return (
    <div className="relative z-20 min-h-screen w-full flex flex-col justify-between items-center pointer-events-none select-none">
      {/* Minimalist Top HUD (Detroit-inspired clinical telemetry) */}
      <header className="w-full px-8 pt-6 flex items-start justify-between">
        <div className="pointer-events-auto bg-bg-alabaster border-l border-t border-ink-obsidian pl-4 pr-3 pt-2 pb-1 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-terracotta inline-block" />
            <span className="font-mono text-[13px] leading-[4.5px] tracking-[0.08em] font-medium text-ink-obsidian uppercase">
              ÉTER.
            </span>
          </div>
          <span className="font-mono text-xs text-hud-slate uppercase tabular-nums">
            Personal Portfolio
          </span>
        </div>

        <div className="pointer-events-auto bg-bg-alabaster border-r border-t border-ink-obsidian pr-4 pl-3 pt-2 pb-1 flex flex-col items-end gap-1">
          <span className="font-mono text-xs text-ink-obsidian tabular-nums">
            18,600 PARTÍCULAS · GPU GLSL
          </span>
          <span className="font-mono text-xs text-hud-slate tabular-nums">
            37.9715° N · 23.7257° E
          </span>
        </div>
      </header>

      {/* Lower Center: EntrySphere + Quiet Kinetic AI Speech */}
      <div className="flex flex-col items-center gap-4 w-full max-w-xl px-8 pb-16">
        <div className="pointer-events-auto flex flex-col items-center gap-2">
          <button
            id="btn-enter-gallery"
            type="button"
            onClick={() => setPhase("gallery")}
            aria-label="Ingresar a la galería espacial"
            className="group relative w-14 h-14 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent-terracotta"
          >
            <span className="sphere-ring absolute inset-0 rounded-full border border-accent-terracotta" />
            <span className="w-9 h-9 rounded-full bg-accent-terracotta border border-ink-obsidian flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-105">
              <span className="w-1.5 h-1.5 rounded-full bg-bg-alabaster" />
            </span>
          </button>
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-hud-slate bg-bg-alabaster px-3 py-0.5">
            [ ENTRAR AL MUSEO ]
          </span>
        </div>

        <div className="pointer-events-auto w-full border-t border-b border-stone-travertine bg-bg-alabaster/95 px-5 py-3">
          <p className="font-mono text-xs text-ink-obsidian text-center min-h-[20px] tracking-wide flex items-center justify-center">
            <span id="ai-kinetic-speech">{typedText}</span>
            <span
              className="ai-caret inline-block w-1.5 h-3.5 bg-accent-terracotta ml-1"
              aria-hidden="true"
            />
          </p>
        </div>
      </div>

      {/* Bottom Corner HUD Brackets */}
      <footer className="fixed bottom-0 left-0 right-0 px-8 pb-6 flex items-end justify-between pointer-events-none">
        <div className="bg-bg-alabaster border-l border-b border-ink-obsidian pl-4 pr-3 pb-2 pt-1">
          <span className="font-mono text-xs text-ink-obsidian uppercase tracking-wider">
            CYBER-CLASSICAL MINIMALISM
          </span>
        </div>
        <div className="bg-bg-alabaster border-r border-b border-ink-obsidian pr-4 pl-3 pb-2 pt-1 text-right">
          <span className="font-mono text-xs text-ink-obsidian uppercase tracking-wider">
            OPERACIÓN 100% MOUSE
          </span>
        </div>
      </footer>
    </div>
  );
}
