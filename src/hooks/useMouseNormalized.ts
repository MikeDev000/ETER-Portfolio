"use client";

import { useEffect, useRef } from "react";
import {
  type PointerNormalized,
  usePortfolioStore,
} from "@/store/usePortfolioStore";

export function useMouseNormalized(): React.RefObject<PointerNormalized> {
  const pointerRef = useRef<PointerNormalized>({ x: 0, y: 0 });

  useEffect(() => {
    const updateFromEvent = (event: PointerEvent) => {
      const width = window.innerWidth || 1280;
      const height = window.innerHeight || 800;

      const nx = (event.clientX / width - 0.5) * 2;
      const ny = -(event.clientY / height - 0.5) * 2;

      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      usePortfolioStore.getState().setPointerNormalized(nx, ny);
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
        usePortfolioStore.getState().setPointerNormalized(0, 0);
      }
    };

    window.addEventListener("pointermove", updateFromEvent, { passive: true });
    window.addEventListener("pointerdown", updateFromEvent, { passive: true });
    window.addEventListener("pointerup", handlePointerEnd, { passive: true });
    window.addEventListener("pointercancel", handlePointerEnd, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointermove", updateFromEvent);
      window.removeEventListener("pointerdown", updateFromEvent);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
    };
  }, []);

  return pointerRef;
}
