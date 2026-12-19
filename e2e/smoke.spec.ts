import { test, expect } from "@playwright/test";

test("home renders and links to the Atlas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("National Parks");
  await page.getByRole("link", { name: "Explore the Atlas" }).first().click();
  await expect(page).toHaveURL(/\/parks/);
  await expect(page.getByRole("heading", { name: "Park Atlas" })).toBeVisible();
});

test("atlas search filters the catalog and opens a park", async ({ page }) => {
  await page.goto("/parks");
  await page.getByLabel("Search parks").fill("zion");
  const zionLink = page.locator('a[href="/parks/zion"]').first();
  await expect(zionLink).toBeVisible();
  await zionLink.click();
  await expect(page).toHaveURL(/\/parks\/zion/);
  await expect(page.getByRole("heading", { name: "Zion National Park", level: 1 })).toBeVisible();
  // Live conditions section is present
  await expect(page.getByText("Today's conditions")).toBeVisible();
});

test("finder produces ranked, explainable results", async ({ page }) => {
  await page.goto("/finder");
  await expect(page.getByText(/parks ranked for you/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Why this rank?" }).first()).toBeVisible();
});

test("a park can be added to a trip", async ({ page }) => {
  await page.goto("/parks/yose");
  await page.getByRole("link", { name: "Add to trip" }).first().click();
  await expect(page).toHaveURL(/\/trip/);
  await expect(page.locator('a[href="/parks/yose"]').first()).toBeVisible();
});
