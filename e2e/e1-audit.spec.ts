import { expect, test } from "@playwright/test";

const PAGES = ["/", "/login", "/privacidad", "/terminos"] as const;

for (const path of PAGES) {
  test(`E1 ${path} carga sin 500, sin errores de consola y sin scroll horizontal`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") {
        errors.push(message.text());
      }
    });

    const response = await page.goto(path);
    expect(response?.status() ?? 0).toBeLessThan(500);
    await expect(page.locator("body")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(overflow).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("E1 /api/health responde JSON sin secretos", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  const payload: unknown = await response.json();
  expect(payload).toMatchObject({ status: "ok", service: "codepro-academy" });
  const serialized = JSON.stringify(payload);
  expect(serialized).not.toMatch(/SUPABASE_SECRET|ONLINECOMPILER_API_KEY|OB3_ISSUER_PRIVATE/);
  expect(serialized).toContain("missing_env");
});
