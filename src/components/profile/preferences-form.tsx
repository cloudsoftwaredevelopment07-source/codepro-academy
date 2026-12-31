"use client";

import { useEffect, useState } from "react";

type Prefs = {
  fontSize: number;
  ligatures: boolean;
  highContrast: boolean;
};

const STORAGE_KEY = "codepro-ui-prefs";

function applyPrefs(prefs: Prefs) {
  document.documentElement.style.fontSize = `${prefs.fontSize}px`;
  document.documentElement.classList.toggle("ligatures-on", prefs.ligatures);
  document.documentElement.classList.toggle("high-contrast", prefs.highContrast);
}

export function PreferencesForm() {
  const [prefs, setPrefs] = useState<Prefs>(() => {
    if (typeof window === "undefined") {
      return { fontSize: 16, ligatures: false, highContrast: false };
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { fontSize: 16, ligatures: false, highContrast: false };
    }
    return JSON.parse(raw) as Prefs;
  });

  useEffect(() => {
    applyPrefs(prefs);
  }, [prefs]);

  function update(next: Prefs) {
    setPrefs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    applyPrefs(next);
  }

  return (
    <form className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold">Preferencias de lectura y código</h2>
      <label className="block text-sm">
        Tamaño de fuente
        <input
          type="range"
          min={14}
          max={22}
          value={prefs.fontSize}
          onChange={(event) => update({ ...prefs, fontSize: Number(event.target.value) })}
          className="mt-2 w-full"
        />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={prefs.ligatures}
          onChange={(event) => update({ ...prefs, ligatures: event.target.checked })}
        />
        Activar ligaduras tipográficas del editor
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={prefs.highContrast}
          onChange={(event) => update({ ...prefs, highContrast: event.target.checked })}
        />
        Alto contraste
      </label>
    </form>
  );
}
