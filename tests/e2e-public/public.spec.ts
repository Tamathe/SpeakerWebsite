import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("sanitized homepage exposes only approved content", async ({ page, request }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Stories" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Notes" })).toHaveCount(0);
  await expect(page.locator(".signal-node")).toHaveCount(3);
  await expect(page.getByText(/3 connected bodies of work/u)).toBeVisible();
  await expect(page.getByText(/related talk/u)).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/editorial review|machine-draft/u);

  const internalLinks = (await page
    .locator('a[href^="/"]')
    .evaluateAll((links) => [
      ...new Set(links.map((link) => link.getAttribute("href")).filter(Boolean)),
    ])) as string[];
  for (const href of internalLinks) {
    const response = await request.get(href);
    expect(response.status(), `${href} should resolve`).toBeLessThan(400);
  }
  expect(errors).toEqual([]);
});

test("every public route is prerendered and accessible", async ({ page, request }) => {
  const manifestResponse = await request.get("/route-manifest.json");
  expect(manifestResponse.ok()).toBe(true);
  const routes = (await manifestResponse.json()) as readonly {
    path: string;
    noindex: boolean;
  }[];
  expect(routes).toHaveLength(5);

  for (const route of routes) {
    expect(route.noindex).toBe(false);
    const response = await page.goto(route.path);
    expect(response?.status(), route.path).toBe(200);
    await expect(page.locator("main#main-content")).toBeVisible();
  }

  await page.goto("/");
  const desktopResults = await new AxeBuilder({ page }).analyze();
  expect(desktopResults.violations).toEqual([]);

  await page.setViewportSize({ width: 320, height: 700 });
  await page.reload();
  await expect(page.getByRole("link", { name: "Contact" })).toBeInViewport();
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  const mobileResults = await new AxeBuilder({ page }).analyze();
  expect(mobileResults.violations).toEqual([]);
});

test("organizer print sheet remains usable in public preview", async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as Window & { __printCalled?: boolean };
    window.print = () => {
      state.__printCalled = true;
    };
  });
  await page.goto("/speaking/?print=1");
  await expect
    .poll(() =>
      page.evaluate(() => (window as Window & { __printCalled?: boolean }).__printCalled),
    )
    .toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".print-one-sheet")).toBeVisible();
});
