import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home project field and transcript story work end to end", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle(/Useful AI in Healthcare/u);
  await expect(page.getByRole("heading", { level: 1, name: "Tama Thé" })).toBeVisible();

  await page.getByRole("button", { name: /AI literacy/u }).click();
  await expect(
    page.locator(".signal-detail").getByRole("heading", { name: "AI literacy" }),
  ).toBeVisible();
  await expect(
    page.locator(".signal-detail").getByRole("link", { name: /Read the project record/u }),
  ).toHaveAttribute("href", "/work/ai-literacy-at-scale/");

  await page.getByRole("button", { name: /Open story: Closing Kentucky/u }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Show transcript" }).click();
  await expect(
    dialog.getByText(/ten-year difference in your life expectancy/u),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: /Open story: Closing Kentucky/u }),
  ).toBeFocused();
  expect(errors).toEqual([]);
});

test("all durable routes are directly addressable", async ({ page }) => {
  const routes = [
    ["/speaking/", "Practical AI for people responsible for what happens next."],
    ["/notes/", "Field notes"],
    ["/work/ahead-cancer-screening/", "AHEAD: closing Kentucky’s cancer-screening gap"],
    ["/stories/ai-incubator-in-action/", "The AI Incubator in action"],
  ] as const;

  for (const [route, heading] of routes) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});

test("home route passes automated accessibility checks", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test("mobile layout keeps contact visible without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Contact" })).toBeInViewport();
});

test("unknown routes return a real noindex 404", async ({ page }) => {
  const response = await page.goto("/definitely-not-a-route/");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "This page is outside the field." }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});

test("print query opens the purpose-built organizer sheet", async ({ page }) => {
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
  await expect(page.locator(".site-header")).toBeHidden();
});

test("@visual desktop and mobile review surfaces", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveScreenshot("home-desktop.png", { fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/speaking/");
  await expect(page).toHaveScreenshot("speaking-mobile.png", { fullPage: true });
});
