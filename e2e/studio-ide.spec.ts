import { expect, test } from "@playwright/test";

const FORBIDDEN_SAVE_TEXT = /guardar progreso en este dispositivo/i;

test.describe("CodePro Studio (/studio) — IDE Multi-Archivo estilo VS Code", () => {
  test("1. Acceso desde el menú, gestión de carpetas/archivos/pestañas, plantillas + autocompletado y ejecución Python multi-archivo en Pyodide", async ({
    page,
    viewport,
  }) => {
    test.setTimeout(90_000);

    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(String(err)));

    const isMobile = Boolean(viewport && viewport.width < 768);
    const isDesktopSidebar = Boolean(viewport && viewport.width >= 1024);

    // 1. Acceder a /studio desde la navegación de la app
    await page.goto("/aprender", { waitUntil: "networkidle" });
    if (isDesktopSidebar) {
      await page.getByTestId("app-sidebar").getByRole("link", { name: /Code Studio/i }).click();
    } else {
      await page
        .getByRole("navigation", { name: "Navegación móvil" })
        .getByRole("link", { name: /Studio/i })
        .click();
    }
    await expect(page).toHaveURL(/\/studio$/);
    await expect(page.getByTestId("code-studio-ide")).toBeVisible();

    // Helper para abrir explorador en móvil (< 768px)
    const ensureExplorerOpen = async () => {
      if (isMobile) {
        const panel = page.getByTestId("studio-mobile-side-panel");
        if (!(await panel.isVisible())) {
          await page.getByTestId("studio-activity-explorer").click();
          await expect(panel).toBeVisible();
        }
      }
    };

    const closeMobileExplorerIfOpen = async () => {
      if (isMobile) {
        const closeBtn = page.getByRole("button", { name: "Cerrar panel del Studio" });
        if (await closeBtn.isVisible()) {
          await closeBtn.click();
        }
      }
    };

    // 2. Crear nueva carpeta `modulos` y nuevo archivo `modulos/saludo.py` dentro
    await ensureExplorerOpen();
    await page.locator('[data-testid="studio-new-folder-btn"]:visible').first().click();
    await page.locator('[data-testid="studio-explorer-input"]:visible').first().fill("modulos");
    await page.locator('[data-testid="studio-explorer-confirm"]:visible').first().click();
    await expect(page.locator('[data-testid="tree-node-modulos"]:visible').first()).toBeVisible();

    await page
      .locator('[data-testid="tree-node-modulos"]:visible')
      .first()
      .getByRole("button", { name: "Nuevo archivo en modulos" })
      .click();
    await page.locator('[data-testid="studio-explorer-input"]:visible').first().fill("saludo.py");
    await page.locator('[data-testid="studio-explorer-confirm"]:visible').first().click();
    await expect(page.getByTestId("studio-tab-modulos/saludo.py")).toBeVisible();

    await closeMobileExplorerIfOpen();

    // Editar modulos/saludo.py, guardar con Ctrl+S y verificar preservación al cambiar pestañas
    const cmContent = page.locator('[data-testid="studio-codemirror-editor"] .cm-content').first();
    await cmContent.click();
    await page.keyboard.press("Control+a");
    await page.keyboard.type('def saludar_studio(nombre: str) -> str:\n    return f"Hola Studio, {nombre}!"');
    await page.keyboard.press("Control+s");
    await expect(page.getByTestId("studio-sync-status")).toContainText("Sincronizado");

    // Alternar a main.py y de regreso a modulos/saludo.py verificando que preserva el contenido
    await page
      .getByTestId("studio-tab-main.py")
      .getByRole("button", { name: "main.py", exact: true })
      .click();
    await expect(cmContent).toContainText("ejecutar_reporte");

    // Ejecutar proyecto Python multi-archivo real en Pyodide (importa paquete/calculos.py + paquete/formato.py + lee datos/estudiantes.json)
    await page.getByTestId("studio-run-btn").click();
    const consoleOut = page.getByTestId("studio-console-output");
    await expect(consoleOut).toContainText("Reporte Académico CodePro Studio", {
      timeout: 45_000,
    });
    await expect(consoleOut).toContainText("Ana Morales");
    await expect(consoleOut).toContainText("Sobresaliente");

    // Regresar a modulos/saludo.py y confirmar que la edición sobrevivió intacta
    await page
      .getByTestId("studio-tab-modulos/saludo.py")
      .getByRole("button", { name: "saludo.py", exact: true })
      .click();
    await expect(cmContent).toContainText("Hola Studio,");

    // Disparar autocompletado inteligente de CodeMirror 6 y comprobar menú visible
    await page.getByTestId("studio-trigger-autocomplete").click();
    await expect(page.locator(".cm-tooltip-autocomplete")).toBeVisible();
    await page.keyboard.press("Escape");

    // 3. Cambiar a plantilla Java 25 LTS y plantilla C# 14 comprobando reconocimiento de sintaxis
    const ensureTemplatesOpen = async () => {
      const tplCard = page.locator('[data-testid="studio-template-java"]:visible').first();
      if (!(await tplCard.isVisible())) {
        await page.getByTestId("studio-activity-templates").click();
        await expect(tplCard).toBeVisible();
      }
    };

    await ensureTemplatesOpen();
    await page.locator('[data-testid="studio-template-java"]:visible').first().click();
    await closeMobileExplorerIfOpen();
    await expect(page.getByTestId("studio-codemirror-editor")).toHaveAttribute(
      "data-language",
      "java",
    );
    await expect(cmContent).toContainText("IO.println");

    await ensureTemplatesOpen();
    await page.locator('[data-testid="studio-template-csharp"]:visible').first().click();
    await closeMobileExplorerIfOpen();
    await expect(page.getByTestId("studio-codemirror-editor")).toHaveAttribute(
      "data-language",
      "csharp",
    );
    await expect(cmContent).toContainText("Console.WriteLine");

    // Verificar autocompletado C# (Console.WriteLine / LINQ / símbolos del proyecto)
    await page.getByTestId("studio-trigger-autocomplete").click();
    await expect(page.locator(".cm-tooltip-autocomplete")).toBeVisible();
    await page.keyboard.press("Escape");

    // 4. Cero scroll horizontal, sin texto prohibido y cero errores de consola
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(FORBIDDEN_SAVE_TEXT);
    expect(consoleErrors).toEqual([]);
  });
});
