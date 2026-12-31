"use client";

import { useEffect, useState } from "react";

/**
 * Calcula el desplazamiento inferior causado por el teclado virtual en móviles
 * usando window.visualViewport con protección para Safari iOS.
 */
export function useVisualViewportInset(): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;

    function updateInset() {
      const rawInset = Math.round(window.innerHeight - vv.height - vv.offsetTop);
      // Protección Safari iOS: ignorar desplazamientos negativos o extremos por barra elástica
      const safe = rawInset > 24 && rawInset < window.innerHeight * 0.7 ? rawInset : 0;
      setInset(safe);
    }

    updateInset();
    vv.addEventListener("resize", updateInset);
    vv.addEventListener("scroll", updateInset);
    window.addEventListener("orientationchange", updateInset);

    return () => {
      vv.removeEventListener("resize", updateInset);
      vv.removeEventListener("scroll", updateInset);
      window.removeEventListener("orientationchange", updateInset);
    };
  }, []);

  return inset;
}
