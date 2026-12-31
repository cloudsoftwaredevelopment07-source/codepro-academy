"use client";

import { useEffect, useState } from "react";
import { computeKeyboardInset, readViewportMetrics } from "@/components/editor/visual-viewport";

export function useVisualViewportInset(): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    let frame = 0;
    let keyboardOpen = false;

    const update = () => {
      const next = computeKeyboardInset(readViewportMetrics(window, keyboardOpen));
      keyboardOpen = next > 0;
      setInset(next);
    };

    const onChange = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.visualViewport?.addEventListener("resize", onChange);
    window.visualViewport?.addEventListener("scroll", onChange);
    window.addEventListener("resize", onChange);

    return () => {
      cancelAnimationFrame(frame);
      window.visualViewport?.removeEventListener("resize", onChange);
      window.visualViewport?.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, []);

  return inset;
}
