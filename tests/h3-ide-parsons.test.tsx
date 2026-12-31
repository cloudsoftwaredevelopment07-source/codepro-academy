import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MobileSymbolBar } from "@/components/ide/mobile-symbol-bar";
import { ParsonsExercise } from "@/components/ide/parsons-exercise";
import { LESSONS_BY_SLUG } from "@/content";
import {
  clearDraftSilent,
  loadDraftSilent,
  saveDraftSilent,
} from "@/lib/storage/drafts-db";

describe("H3 — Parsons accesible, barra móvil >= 44px y auto-guardado IndexedDB silencioso", () => {
  it("guarda, recupera y limpia borradores en IndexedDB sin botones locales", async () => {
    await saveDraftSilent("variables-como-etiquetas", "python", "x = 42\nprint(x)");
    const restored = await loadDraftSilent("variables-como-etiquetas", "python");
    expect(restored).toBe("x = 42\nprint(x)");

    await clearDraftSilent("variables-como-etiquetas", "python");
    const afterClear = await loadDraftSilent("variables-como-etiquetas", "python");
    expect(afterClear).toBeNull();
  });

  it("permite resolver ParsonsExercise mediante botones táctiles de orden e indentación", async () => {
    const user = userEvent.setup();
    const parsonsLesson = LESSONS_BY_SLUG["primer-algoritmo-paso-a-paso-parsons"]!;
    expect(parsonsLesson.parsons).toBeDefined();

    render(<ParsonsExercise problem={parsonsLesson.parsons!} />);

    // Agrega bloques válidos en el orden esperado y aplica indentación con botones
    const orderedValid = parsonsLesson.parsons!.blocks
      .filter((b) => !b.distractor)
      .sort((a, b) => a.expectedOrder - b.expectedOrder);

    for (const block of orderedValid) {
      const btn = screen.getByRole("button", { name: `Agregar bloque: ${block.code}` });
      await user.click(btn);
    }

    const indentButtons = screen.getAllByRole("button", { name: "Indentar bloque" });
    for (let i = 0; i < orderedValid.length; i++) {
      const needed = orderedValid[i]!.expectedIndent;
      for (let step = 0; step < needed; step++) {
        await user.click(indentButtons[i]!);
      }
    }

    await user.click(screen.getByTestId("parsons-verify-btn"));
    expect(screen.getByRole("status")).toHaveTextContent(/excelente/i);
  });

  it("inserta símbolos desde MobileSymbolBar con botones de altura táctil h-11 (44px)", async () => {
    const user = userEvent.setup();
    const onInsert = vi.fn();
    render(<MobileSymbolBar onInsert={onInsert} />);

    const tabBtn = screen.getByRole("button", { name: /sangría/i });
    expect(tabBtn.className).toContain("h-11");
    expect(tabBtn.className).toContain("min-w-11");
    await user.click(tabBtn);
    expect(onInsert).toHaveBeenCalledWith("    ");

    const arrowBtn = screen.getByRole("button", { name: "Flecha" });
    await user.click(arrowBtn);
    expect(onInsert).toHaveBeenCalledWith("->");
  });
});
