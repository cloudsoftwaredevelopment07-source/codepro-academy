import { expect, test } from "@playwright/test";

async function openCodeTab(page: import("@playwright/test").Page) {
  if ((page.viewportSize()?.width ?? 1280) < 768) {
    await page.getByRole("button", { name: "Código" }).click();
  }
}

test("el laboratorio renderiza CodeMirror y la barra de símbolos", async ({ page }) => {
  await page.goto("/aprender/m1-fundamentos-python/variables-y-referencias");
  await openCodeTab(page);
  await expect(page.getByTestId("code-lab-editor")).toBeVisible();
  await page.getByRole("button", { name: "Java" }).click();
  await expect(page.getByTestId("code-lab-editor")).toBeVisible();
  await page.getByRole("button", { name: "C#" }).click();
  await expect(page.getByTestId("code-lab-editor")).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(overflow).toBe(true);

  if ((page.viewportSize()?.width ?? 1280) < 768) {
    const key = page.getByTestId("mobile-symbol-bar").getByRole("button").first();
    const box = await key.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
  }
});
