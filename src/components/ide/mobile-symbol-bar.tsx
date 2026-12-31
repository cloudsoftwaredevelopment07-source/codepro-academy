"use client";

import { useVisualViewportInset } from "@/hooks/use-visual-viewport-inset";

const SYMBOLS: { label: string; insert: string; aria: string }[] = [
  { label: "{", insert: "{", aria: "Llave izquierda" },
  { label: "}", insert: "}", aria: "Llave derecha" },
  { label: "(", insert: "(", aria: "Paréntesis izquierdo" },
  { label: ")", insert: ")", aria: "Paréntesis derecho" },
  { label: "[", insert: "[", aria: "Corchete izquierdo" },
  { label: "]", insert: "]", aria: "Corchete derecho" },
  { label: ";", insert: ";", aria: "Punto y coma" },
  { label: ":", insert: ":", aria: "Dos puntos" },
  { label: "=", insert: "=", aria: "Signo igual" },
  { label: '"', insert: '"', aria: "Comillas dobles" },
  { label: "'", insert: "'", aria: "Comilla simple" },
  { label: "->", insert: "->", aria: "Flecha" },
  { label: "Tab", insert: "    ", aria: "Insertar sangría de 4 espacios" },
];

export function MobileSymbolBar({
  onInsert,
}: {
  onInsert: (text: string) => void;
}) {
  const viewportInset = useVisualViewportInset();

  return (
    <div
      data-testid="mobile-symbol-bar"
      style={viewportInset > 0 ? { bottom: `${viewportInset}px` } : undefined}
      className="flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 lg:hidden"
      role="toolbar"
      aria-label="Barra rápida de símbolos de código"
    >
      {SYMBOLS.map((item) => (
        <button
          key={item.label}
          type="button"
          aria-label={item.aria}
          onMouseDown={(event) => {
            // Evita perder el foco del editor CodeMirror al tocar el símbolo.
            event.preventDefault();
          }}
          onClick={() => onInsert(item.insert)}
          className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-base)] px-2.5 font-mono text-sm font-semibold text-[var(--text-primary)] active:bg-blue-600 active:text-white cursor-pointer"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
