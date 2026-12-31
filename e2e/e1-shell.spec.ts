import { expect, test } from "@playwright/test";

test("la landing carga en español y no desborda a 320px", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Aprende a programar");
  await expect(page.getByRole("link", { name: "política de privacidad" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(overflow).toBe(true);
});

test("login y registro son páginas reales", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
  await page.goto("/registro");
  await expect(page.getByLabel("Año de nacimiento")).toBeVisible();
  await page.goto("/privacidad");
  await expect(page.getByRole("heading", { name: "Política de privacidad" })).toBeVisible();
});
