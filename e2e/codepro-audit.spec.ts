import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const FORBIDDEN_SAVE_TEXT = /guardar progreso en este dispositivo/i;

const AUDIT_PAGES = [
  "/",
  "/registro",
  "/login",
  "/aprender",
  "/aprender/m0-pensamiento-computacional/pensamiento-computacional-y-descomposicion",
  "/glosario",
  "/certificados",
];

test.describe("H6: Auditoría Integral CodePro Academy", () => {
  test("1. Landing / renderiza secciones comerciales y selector interactivo Python/Java/C# sin errores de consola", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(String(err)));

    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Python 3.14").first()).toBeVisible();

    // Conmutar entre Python 3.14, Java 25 LTS y C# 14 en el visor del Hero
    const javaTab = page.getByRole("tab", { name: /Java/i }).first();
    await javaTab.click();
    await expect(page.getByText(/IO\.println/i).first()).toBeVisible();

    const csharpTab = page.getByRole("tab", { name: /C#/i }).first();
    await csharpTab.click();
    await expect(page.getByText(/EvaluarBeca/i).first()).toBeVisible();

    // Cero scroll horizontal en cualquier viewport
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(consoleErrors).toEqual([]);
  });

  test("2. /registro y /login están claramente separados sin bucles ni mensajes confusos", async ({
    page,
  }) => {
    await page.goto("/registro", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/registro$/);
    await expect(page.getByRole("heading", { name: /crea tu cuenta/i })).toBeVisible();
    await expect(page.getByLabel(/nombre completo/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /continuar con google/i })).toBeVisible();

    await page.goto("/login", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: /iniciar sesión/i })).toBeVisible();
    await expect(page.getByLabel(/nombre completo/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /continuar con google/i })).toBeVisible();
  });

  test("3. Sidebar bidireccional: colapsa/expande en laptop 1280x800 y drawer deslizable en tablet/móvil", async ({
    page,
    viewport,
  }) => {
    await page.goto("/aprender", { waitUntil: "networkidle" });

    if (viewport && viewport.width >= 1024) {
      const sidebar = page.getByTestId("app-sidebar");
      const toggle = page.getByTestId("sidebar-toggle");

      await expect(sidebar).toBeVisible();
      const expandedBox = await sidebar.boundingBox();
      expect(expandedBox?.width ?? 0).toBeGreaterThan(200);

      await toggle.click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "true");
      await page.waitForTimeout(260);
      const collapsedBox = await sidebar.boundingBox();
      expect(collapsedBox?.width ?? 999).toBeLessThan(90);

      await toggle.click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
      await page.waitForTimeout(260);
      const reExpandedBox = await sidebar.boundingBox();
      expect(reExpandedBox?.width ?? 0).toBeGreaterThan(200);

      // Atajo de teclado Ctrl+B también repliega y despliega
      await page.keyboard.press("Control+b");
      await expect(sidebar).toHaveAttribute("data-collapsed", "true");
      await page.keyboard.press("Control+b");
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
    } else {
      await page.getByRole("button", { name: "Abrir menú lateral" }).click();
      const closeBtn = page.getByRole("button", { name: "Cerrar menú lateral" });
      await expect(closeBtn).toBeVisible();
      await closeBtn.click();
      await expect(closeBtn).toHaveCount(0);
      await expect(page.getByRole("navigation", { name: "Navegación móvil" })).toBeVisible();
    }
  });

  test("4. Ausencia total del botón antiguo 'Guardar progreso en este dispositivo' en toda la app", async ({
    page,
  }) => {
    for (const route of AUDIT_PAGES) {
      await page.goto(route, { waitUntil: "networkidle" });
      const bodyText = await page.locator("body").innerText();
      expect(bodyText, `Texto prohibido encontrado en ${route}`).not.toMatch(FORBIDDEN_SAVE_TEXT);
    }
  });

  test("5. Navegación secuencial en lecciones: Siguiente lección y Lección anterior actualizan progreso", async ({
    page,
  }) => {
    await page.goto(
      "/aprender/m0-pensamiento-computacional/pensamiento-computacional-y-descomposicion",
      { waitUntil: "networkidle" },
    );

    const progress = page.getByTestId("lesson-progress-indicator");
    await expect(progress).toContainText("1/12");

    await page.getByTestId("next-lesson-link").click();
    await expect(page).toHaveURL(/la-maquina-nocional-pila-y-monton/);
    await expect(progress).toContainText("2/12");

    await page.getByTestId("prev-lesson-link").click();
    await expect(page).toHaveURL(/pensamiento-computacional-y-descomposicion/);
    await expect(progress).toContainText("1/12");
  });

  test("6. CodeMirror 6 cambia Python/Java/C#, Parsons funciona por botones/teclado y /glosario busca sin scroll horizontal en 320px", async ({
    page,
    viewport,
  }) => {
    await page.goto(
      "/aprender/m0-pensamiento-computacional/primer-algoritmo-paso-a-paso-parsons",
      { waitUntil: "networkidle" },
    );

    const isMobileOrTablet = Boolean(viewport && viewport.width < 1024);

    // En móvil/tablet el editor vive en la pestaña Código; en laptop está siempre visible
    if (isMobileOrTablet) {
      await page.getByRole("tab", { name: /^Código$/i }).click();
    }

    // CodeMirror 6 montado (clase .cm-editor) y conmutación entre lenguajes
    await expect(page.locator(".cm-editor:visible").first()).toBeVisible();
    await expect(page.locator('[data-testid="sync-status-indicator"]:visible').first()).toBeVisible();

    const javaLangTab = page.locator('[data-testid="editor-lang-java"]:visible').first();
    await javaLangTab.click();
    await expect(javaLangTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".cm-content:visible").first()).toContainText(/void main|IO\.println/i);

    const csharpLangTab = page.locator('[data-testid="editor-lang-csharp"]:visible').first();
    await csharpLangTab.click();
    await expect(csharpLangTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".cm-content:visible").first()).toContainText(/Console\.WriteLine/i);

    const pythonLangTab = page.locator('[data-testid="editor-lang-python"]:visible').first();
    await pythonLangTab.click();
    await expect(pythonLangTab).toHaveAttribute("aria-selected", "true");

    // Volver a Teoría en móvil/tablet para interactuar con Parsons
    if (isMobileOrTablet) {
      await page.getByRole("tab", { name: /^Teoría$/i }).click();
    }

    const parsonsAddBtn = page.locator('button[aria-label^="Agregar bloque:"]:visible').first();
    await parsonsAddBtn.click();
    const solutionList = page.locator('[data-testid="parsons-solution-list"]:visible').first();
    await expect(solutionList).toBeVisible();
    const firstItem = solutionList.locator("li").first();
    await expect(firstItem).toContainText("L1·I0");
    await firstItem.getByRole("button", { name: "Indentar bloque", exact: true }).click();
    await expect(firstItem).toContainText("L1·I1");
    await firstItem.focus();
    await page.keyboard.press("ArrowRight");
    await expect(firstItem).toContainText("L1·I2");

    // Glosario en español y verificación de cero scroll horizontal incluso en 320px
    await page.goto("/glosario", { waitUntil: "networkidle" });
    const search = page.getByLabel("Buscar términos en el glosario");
    await search.fill("falso amigo");
    await expect(page.getByText(/Falso Amigo/i).first()).toBeVisible();
    await expect(page.getByText(/Dónde se rompe la analogía/i).first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);
  });

  test("7. /verify/[code], PDF con QR y prohibiciones técnicas (sin monaco, puppeteer ni middleware.ts)", async ({
    page,
    request,
  }) => {
    const code = "demo-ob3-python-fundamentos";
    await page.goto(`/verify/${code}`, { waitUntil: "networkidle" });
    await expect(page.getByText(/Firma Ed25519 verificada/i)).toBeVisible();
    await expect(page.getByText(/Ana Sofía Morales/i)).toBeVisible();

    const pdfRes = await request.get(`/api/credentials/${code}/pdf`);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBuf = await pdfRes.body();
    expect(pdfBuf.subarray(0, 5).toString("latin1")).toBe("%PDF-");

    const pngRes = await request.get(`/api/credentials/${code}/png`);
    expect(pngRes.status()).toBe(200);
    expect(pngRes.headers()["content-type"]).toContain("image/png");

    const didRes = await request.get("/.well-known/did.json");
    expect(didRes.status()).toBe(200);
    const didJson = (await didRes.json()) as { id?: string };
    expect(didJson.id).toMatch(/^did:web:/);

    // Prohibiciones estructurales del repositorio
    const root = process.cwd();
    expect(existsSync(path.join(root, "middleware.ts"))).toBe(false);
    expect(existsSync(path.join(root, "src/middleware.ts"))).toBe(false);
    expect(existsSync(path.join(root, "src/proxy.ts"))).toBe(true);
    const pkg = readFileSync(path.join(root, "package.json"), "utf8");
    expect(pkg).not.toContain("monaco-editor");
    expect(pkg).not.toContain("puppeteer");
  });
});
