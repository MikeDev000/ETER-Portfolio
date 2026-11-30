"use client";

import { useEffect, useRef } from "react";
import {
  type PointerNormalized,
  usePortfolioStore,
} from "@/store/usePortfolioStore";

export function useMouseNormalized(): React.RefObject<PointerNormalized> {
  const pointerRef = useRef<PointerNormalized>({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const width = window.innerWidth || 1280;
      const height = window.innerHeight || 800;

      const nx = (event.clientX / width - 0.5) * 2;
      const ny = -(event.clientY / height - 0.5) * 2;

      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      usePortfolioStore.getState().setPointerNormalized(nx, ny);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return pointerRef;
}
