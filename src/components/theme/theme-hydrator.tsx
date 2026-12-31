"use client";

import { useEffect } from "react";

const STORAGE_KEY = "codepro:ui-prefs";

export type ClientUiPrefs = {
  theme: "dark" | "light";
  ligatures: boolean;
  highContrast: boolean;
  fontSize: number;
};

export const DEFAULT_CLIENT_PREFS: ClientUiPrefs = {
  theme: "dark",
  ligatures: false,
  highContrast: false,
  fontSize: 15,
};

export function applyClientPrefs(prefs: ClientUiPrefs): void {
  const root = document.documentElement;
  root.dataset.theme = prefs.theme;
  root.dataset.ligatures = prefs.ligatures ? "true" : "false";
  root.dataset.contrast = prefs.highContrast ? "high" : "normal";
  root.style.setProperty("--editor-font-size", `${prefs.fontSize}px`);
}

export function readClientPrefs(): ClientUiPrefs {
  if (typeof window === "undefined") return DEFAULT_CLIENT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CLIENT_PREFS;
    const parsed = JSON.parse(raw) as Partial<ClientUiPrefs>;
    return {
      theme: parsed.theme === "light" ? "light" : "dark",
      ligatures: Boolean(parsed.ligatures),
      highContrast: Boolean(parsed.highContrast),
      fontSize:
        typeof parsed.fontSize === "number" && parsed.fontSize >= 12 && parsed.fontSize <= 22
          ? parsed.fontSize
          : 15,
    };
  } catch {
    return DEFAULT_CLIENT_PREFS;
  }
}

export function saveClientPrefs(prefs: ClientUiPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage puede estar restringido en navegación privada.
  }
  applyClientPrefs(prefs);
}

export function ThemeHydrator() {
  useEffect(() => {
    applyClientPrefs(readClientPrefs());
  }, []);

  return null;
}
