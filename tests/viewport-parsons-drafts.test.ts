import { describe, expect, it } from "vitest";
import { computeKeyboardInset } from "@/components/editor/visual-viewport";
import { changeIndent, moveLine, type ParsonsLine } from "@/components/lab/parsons-exercise";
import { loadDraft, saveDraft } from "@/lib/storage/drafts-db";
import { enqueueSync, flushSyncQueue } from "@/lib/offline/sync-queue";

describe("useVisualViewportInset", () => {
  it("calcula el inset del teclado", () => {
    expect(
      computeKeyboardInset({
        layoutHeight: 800,
        visualHeight: 500,
        offsetTop: 0,
        keyboardOpenPreviously: false,
      }),
    ).toBe(300);
  });

  it("ignora offsetTop residual de Safari al cerrar el teclado", () => {
    expect(
      computeKeyboardInset({
        layoutHeight: 800,
        visualHeight: 790,
        offsetTop: 10,
        keyboardOpenPreviously: false,
      }),
    ).toBe(0);
  });
});

describe("Parsons", () => {
  const lines: ParsonsLine[] = [
    { id: "a", text: "uno", indent: 0 },
    { id: "b", text: "dos", indent: 0 },
  ];

  it("sube y baja líneas", () => {
    expect(moveLine(lines, "b", -1).map((line) => line.id)).toEqual(["b", "a"]);
  });

  it("indenta y desindenta", () => {
    expect(changeIndent(lines, "a", 1)[0]?.indent).toBe(1);
    expect(changeIndent([{ id: "a", text: "uno", indent: 0 }], "a", -1)[0]?.indent).toBe(0);
  });
});

describe("drafts-db", () => {
  it("guarda y recupera un borrador", async () => {
    await saveDraft({
      key: "lesson:python",
      code: "print(1)",
      language: "python",
      updatedAt: 1,
      syncState: "local",
    });
    const loaded = await loadDraft("lesson:python");
    expect(loaded?.code).toBe("print(1)");
  });
});

describe("cola offline", () => {
  it("es idempotente por UUID", async () => {
    const item = {
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
      kind: "progress" as const,
      payload: { lesson: "m0" },
      createdAt: Date.now(),
    };
    expect(await enqueueSync(item)).toBe("inserted");
    expect(await enqueueSync(item)).toBe("duplicate");
    const flushed = await flushSyncQueue(async () => true);
    expect(flushed.sent).toBe(1);
  });
});
