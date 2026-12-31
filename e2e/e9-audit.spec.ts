import { expect, test } from "@playwright/test";

test("recorrido completo sin scroll horizontal ni errores de página", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.goto("/glosario");
  await page.getByLabel("Buscar en el glosario").fill("función");
  await expect(page.getByRole("heading", { name: "Función" })).toBeVisible();
  await page.goto("/aprender/m0-pensamiento-computacional/algoritmo-y-descomposicion");
  if ((page.viewportSize()?.width ?? 1280) < 768) {
    await page.getByRole("button", { name: "Código" }).click();
  }
  await page.getByLabel("Predict: ¿qué crees que ocurrirá?").fill("Imprimirá los pasos en orden.");
  await expect(page.getByRole("button", { name: "Ejecutar" })).toBeEnabled();
  await page.getByRole("button", { name: "Java" }).click();
  await expect(page.getByTestId("code-lab-editor")).toBeVisible();
  await page.getByRole("button", { name: "C#" }).click();
  await expect(page.getByTestId("code-lab-editor")).toBeVisible();
  await page.getByRole("button", { name: "Python", exact: true }).click();
  await page.locator(".cm-content").click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type("print(nombre_inexistente)");
  await page.getByRole("button", { name: "Ejecutar" }).click();
  if ((page.viewportSize()?.width ?? 1280) < 768) {
    await page.getByRole("button", { name: "Consola y pruebas" }).click();
  }
  await expect(page.locator("pre").filter({ hasText: /NameError|Python no conoce|nombre/i })).toBeVisible({
    timeout: 30_000,
  });
  await page.goto("/verify/CP-DEMO-M0");
  await expect(page.getByRole("heading", { name: "Verificación de credencial" })).toBeVisible();
  const pdf = await page.request.get("/api/credentials/CP-DEMO-M0/pdf");
  expect(pdf.ok()).toBeTruthy();
  const body = await pdf.body();
  expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(overflow).toBe(true);
  expect(errors).toEqual([]);
});
