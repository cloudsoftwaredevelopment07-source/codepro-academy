import { expect, test } from "@playwright/test";

test("recorrido público y de laboratorio sin scroll horizontal", async ({ page }) => {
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
