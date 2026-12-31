import { expect, test } from "@playwright/test";

test("el callback sin código vuelve a login con un mensaje visible", async ({ page }) => {
  await page.goto("/auth/callback");
  await expect(page).toHaveURL(/\/login\?error=/);
  await expect(page.getByRole("alert").filter({ hasText: /sesión|autenticación|código/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Entrar a CodePro Academy" })).toBeVisible();
});

test("login muestra el error de autenticación", async ({ page }) => {
  await page.goto("/login?error=callback");
  await expect(
    page.getByRole("alert").filter({ hasText: "inicio de sesión" }),
  ).toBeVisible();
});

test("el catálogo y la lección M0 se abren sin bloquear el editor", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ver el catálogo" })).toBeVisible();
  await page.getByRole("link", { name: "Ver el catálogo" }).click();
  await expect(page.getByRole("heading", { name: "Catálogo de aprendizaje" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Pensamiento computacional y máquina nocional", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sección: Contenido" }).first()).toBeVisible();
  await page.getByRole("link", { name: "Algoritmo y descomposición" }).click();
  await expect(page.getByRole("heading", { name: "Algoritmo y descomposición" })).toBeVisible();
  if ((page.viewportSize()?.width ?? 1280) < 768) {
    await page.getByRole("button", { name: "Código" }).click();
  }
  await expect(page.getByTestId("code-lab-editor")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(overflow).toBe(true);
});
