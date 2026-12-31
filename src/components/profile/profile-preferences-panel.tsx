"use client";

import { useState } from "react";
import { Contrast, Moon, Sun, Type } from "lucide-react";
import {
  readClientPrefs,
  saveClientPrefs,
  type ClientUiPrefs,
} from "@/components/theme/theme-hydrator";
import { cn } from "@/lib/cn";

export function ProfilePreferencesPanel() {
  const [prefs, setPrefs] = useState<ClientUiPrefs>(() => readClientPrefs());

  function update(partial: Partial<ClientUiPrefs>) {
    const next = { ...prefs, ...partial };
    setPrefs(next);
    saveClientPrefs(next);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="text-sm font-semibold">Apariencia de la plataforma</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Dark mode profesional activo por defecto. Puedes cambiar a modo claro en cualquier
          momento.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => update({ theme: "dark" })}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium cursor-pointer",
              prefs.theme === "dark"
                ? "border-blue-500/60 bg-blue-500/15 text-blue-200"
                : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]",
            )}
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
            Modo oscuro
          </button>
          <button
            type="button"
            onClick={() => update({ theme: "light" })}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium cursor-pointer",
              prefs.theme === "light"
                ? "border-blue-500/60 bg-blue-500/15 text-blue-700"
                : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]",
            )}
          >
            <Sun className="h-4 w-4" aria-hidden="true" />
            Modo claro
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="text-sm font-semibold">Tipografía y accesibilidad del editor</h2>

        <label className="flex items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Type className="h-4 w-4 text-blue-400" aria-hidden="true" />
            Ligaduras de fuente en JetBrains Mono (desactivadas por defecto)
          </span>
          <input
            type="checkbox"
            checked={prefs.ligatures}
            onChange={(e) => update({ ligatures: e.target.checked })}
            className="h-4 w-4 accent-blue-600"
          />
        </label>

        <label className="flex items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Contrast className="h-4 w-4 text-blue-400" aria-hidden="true" />
            Alto contraste en bordes y textos secundarios
          </span>
          <input
            type="checkbox"
            checked={prefs.highContrast}
            onChange={(e) => update({ highContrast: e.target.checked })}
            className="h-4 w-4 accent-blue-600"
          />
        </label>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Tamaño de fuente del código</span>
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {prefs.fontSize}px
            </span>
          </div>
          <input
            type="range"
            min={12}
            max={22}
            value={prefs.fontSize}
            onChange={(e) => update({ fontSize: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>
      </div>
    </div>
  );
}
