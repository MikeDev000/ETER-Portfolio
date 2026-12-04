"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

type CursorMode = "default" | "card" | "link" | "action" | "drag";

const CURSOR_ANCHOR_STYLE: CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: 0,
  height: 0,
  overflow: "visible",
  pointerEvents: "none",
  zIndex: 9999,
};

const CURSOR_RING_STYLE: CSSProperties = {
  transition:
    "width 220ms cubic-bezier(0.22, 1, 0.36, 1), height 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease",
};

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const targetPosRef = useRef<{ x: number; y: number }>({ x: -100, y: -100 });
  const currentPosRef = useRef<{ x: number; y: number }>({ x: -100, y: -100 });
  const visibleRef = useRef<boolean>(false);

  const [domCursorMode, setDomCursorMode] = useState<
    "default" | "link" | "action"
  >("default");
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const phase = usePortfolioStore((state) => state.phase);
  const hoveredProjectId = usePortfolioStore((state) => state.hoveredProjectId);
  const activeProjectId = usePortfolioStore((state) => state.activeProjectId);
  const galleryDragMoved = usePortfolioStore((state) => state.galleryDragMoved);
  const sphereHovered = usePortfolioStore((state) => state.sphereHovered);

  // Derive active cursor mode: 3D Gallery Card (+) takes strict priority when hovering a card
  let mode: CursorMode = domCursorMode;
  if (phase === "gallery" && galleryDragMoved) {
    mode = "drag";
  } else if (
    phase === "gallery" &&
    hoveredProjectId !== null &&
    activeProjectId === null
  ) {
    mode = "card";
  } else if (phase === "intro" && sphereHovered) {
    mode = "action";
  }

  useEffect(() => {
    const hasFinePointer =
      window.matchMedia("(any-pointer: fine)").matches ||
      window.matchMedia("(pointer: fine)").matches;

    if (hasFinePointer) {
      document.body.classList.add("has-custom-cursor");
    }

    let rafId = 0;

    const updateModeFromTarget = (targetEl: Element | null) => {
      if (!targetEl || typeof targetEl.closest !== "function") {
        setDomCursorMode("default");
        return;
      }

      const explicitCursorEl = targetEl.closest("[data-cursor]");
      const explicitMode = explicitCursorEl?.getAttribute("data-cursor");

      if (explicitMode === "link" || targetEl.closest("a[href]")) {
        setDomCursorMode("link");
      } else if (
        explicitMode === "action" ||
        targetEl.closest("button, [role='button'], [role='tab']")
      ) {
        setDomCursorMode("action");
      } else {
        setDomCursorMode("default");
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        if (visibleRef.current) {
          visibleRef.current = false;
          setIsVisible(false);
        }
        document.body.classList.remove("has-custom-cursor");
        return;
      }

      if (!document.body.classList.contains("has-custom-cursor")) {
        document.body.classList.add("has-custom-cursor");
      }

      targetPosRef.current.x = event.clientX;
      targetPosRef.current.y = event.clientY;

      if (!visibleRef.current) {
        currentPosRef.current.x = event.clientX;
        currentPosRef.current.y = event.clientY;
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${event.clientX.toFixed(1)}px, ${event.clientY.toFixed(1)}px, 0)`;
        }
        visibleRef.current = true;
        setIsVisible(true);
      }

      updateModeFromTarget(event.target as Element | null);
    };

    const handlePointerLeaveWindow = () => {
      visibleRef.current = false;
      setIsVisible(false);
    };

    const animateCursor = () => {
      rafId = window.requestAnimationFrame(animateCursor);
      const el = cursorRef.current;
      if (!el || !visibleRef.current) return;

      currentPosRef.current.x +=
        (targetPosRef.current.x - currentPosRef.current.x) * 0.18;
      currentPosRef.current.y +=
        (targetPosRef.current.y - currentPosRef.current.y) * 0.18;

      el.style.transform = `translate3d(${currentPosRef.current.x.toFixed(1)}px, ${currentPosRef.current.y.toFixed(1)}px, 0)`;
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("mouseleave", handlePointerLeaveWindow);
    rafId = window.requestAnimationFrame(animateCursor);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeaveWindow);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const isDarkGround = phase === "about" && activeProjectId === null;

  let ringClass = isDarkGround
    ? "w-5 h-5 border border-bg-alabaster/80 bg-transparent"
    : "w-5 h-5 border border-ink-obsidian bg-transparent";

  if (mode === "card") {
    ringClass = "w-10 h-10 border border-ink-obsidian bg-bg-alabaster";
  } else if (mode === "link") {
    ringClass = "w-8 h-8 border border-accent-terracotta bg-bg-alabaster";
  } else if (mode === "action") {
    ringClass =
      "w-7 h-7 border border-accent-terracotta bg-accent-terracotta/10";
  } else if (mode === "drag") {
    ringClass =
      "w-4 h-4 border border-accent-terracotta bg-accent-terracotta/20";
  }

  return (
    <>
      <style>{`
        @media (any-pointer: fine) {
          body.has-custom-cursor,
          body.has-custom-cursor * {
            cursor: none !important;
          }
        }
      `}</style>
      <div
        id="editorial-cursor"
        ref={cursorRef}
        data-cursor-mode={mode}
        aria-hidden="true"
        style={CURSOR_ANCHOR_STYLE}
        className="fixed top-0 left-0 w-0 h-0 pointer-events-none select-none"
      >
        <div
          style={CURSOR_RING_STYLE}
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center pointer-events-none ${ringClass} ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          {mode === "card" ? (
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
          ) : mode === "link" ? (
            <span
              id="editorial-cursor-glyph"
              className="font-mono text-xs text-ink-obsidian leading-none"
            >
              ↗
            </span>
          ) : (
            <span
              id="editorial-cursor-dot"
              className="w-1 h-1 rounded-full bg-accent-terracotta"
            />
          )}
        </div>
      </div>
    </>
  );
}
