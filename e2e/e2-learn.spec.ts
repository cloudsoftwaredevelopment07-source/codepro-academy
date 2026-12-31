import { expect, test } from "@playwright/test";

test("el glosario busca en español sin desbordar", async ({ page }) => {
  await page.goto("/glosario");
  await page.getByLabel("Buscar en el glosario").fill("variable");
  await expect(page.getByRole("heading", { name: "Variable" })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(overflow).toBe(true);
});
