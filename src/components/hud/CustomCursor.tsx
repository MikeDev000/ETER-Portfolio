"use client";

import { useEffect, useRef } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const phase = usePortfolioStore((state) => state.phase);
  const hoveredProjectId = usePortfolioStore((state) => state.hoveredProjectId);
  const activeProjectId = usePortfolioStore((state) => state.activeProjectId);

  const isCursorActive =
    phase === "gallery" &&
    hoveredProjectId !== null &&
    activeProjectId === null;

  useEffect(() => {
    if (isCursorActive) {
      document.body.classList.add("cursor-gallery-active");
      document.body.style.cursor = "none";
    } else {
      document.body.classList.remove("cursor-gallery-active");
      document.body.style.cursor = "";
    }

    return () => {
      document.body.classList.remove("cursor-gallery-active");
      document.body.style.cursor = "";
    };
  }, [isCursorActive]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!cursorRef.current) return;
      cursorRef.current.style.transform = `translate3d(${event.clientX - 20}px, ${event.clientY - 20}px, 0)`;
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div
      id="custom-plus-cursor"
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[90] w-10 h-10 rounded-full border border-ink-obsidian bg-bg-alabaster flex items-center justify-center transition-opacity duration-150 ${
        isCursorActive ? "opacity-100" : "opacity-0"
      }`}
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    >
      <svg
        className="w-4 h-4 text-ink-obsidian"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <line x1="8" y1="3" x2="8" y2="13" />
        <line x1="3" y1="8" x2="13" y2="8" />
      </svg>
    </div>
  );
}
