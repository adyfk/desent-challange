import { expect, test } from "@playwright/test";

async function openBlankCanvas(page: import("@playwright/test").Page) {
  await page.goto("/");
  await expect(page.getByText("Board").first()).toBeVisible();
  const viewport = page.viewportSize();

  if (viewport && viewport.width < 1280) {
    await expect(page.getByRole("button", { name: /Basket/i }).first()).toBeVisible();
    return;
  }

  await expect(page.getByText("Nothing added yet")).toBeVisible();
}

test("blank-canvas flow supports quick autofill and scene editing on the same surface", async ({
  page,
}) => {
  await openBlankCanvas(page);
  await page.getByRole("button", { name: "Preview in room" }).first().click();
  await expect(page.getByText("Preview in room is under development.")).toBeVisible();

  await page.getByRole("button", { name: "Tomorrow Ready" }).first().click();
  await expect(page.getByText("Mechanical Adjustable Desk - 120x70").first()).toBeVisible();

  await page.getByRole("button", { name: /^Open Accessories$/ }).click();
  await page.getByRole("searchbox", { name: /Search accessories/i }).fill("keyboard");
  await page.getByRole("button", { name: "Add Logitech MX Keyboard", exact: true }).click();
  await expect(page.getByText("Logitech MX Keyboard").first()).toBeVisible();
});

test("basket can hold standalone quantities without a full workspace scene", async ({ page }) => {
  await openBlankCanvas(page);

  await page
    .getByRole("button", {
      name: /Add Ergonomic Office Chair - Upright Work Mode to basket/i,
    })
    .first()
    .click();
  await page
    .getByRole("button", {
      name: /Increase quantity for Ergonomic Office Chair - Upright Work Mode/i,
    })
    .first()
    .click();

  const quoteRail = page.getByRole("complementary");

  await expect(quoteRail).toContainText("2 units • 1 item");

  const hasTallPageOverflow = await page.evaluate(() => {
    return document.documentElement.scrollHeight > window.innerHeight + 4;
  });

  expect(hasTallPageOverflow).toBe(false);

  await quoteRail.getByRole("link", { name: "Checkout" }).first().click();
  await expect(page).toHaveURL(/\/summary\?cycle=monthly$/);
  await expect(page.getByText(/Review your Monis setup before rent/i)).toBeVisible();
});

test.describe("mobile studio", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  });

  test("opens the contextual catalog as a sheet and keeps the live total visible", async ({
    page,
  }) => {
    await openBlankCanvas(page);
    await expect(page.getByText("Current surface")).toBeVisible();
    await page.getByRole("button", { name: "Preview in room" }).first().click();
    await expect(page.getByText("Preview in room is under development.")).toBeVisible();

    await page.getByRole("button", { name: "Swap Desk" }).first().click({ force: true });
    await expect(page.getByRole("dialog", { name: "Desk" })).toBeVisible();
    await page
      .getByRole("button", { name: /Select Electrical Adjustable Desk - 120x60/i })
      .click({ force: true });

    const desksDialog = page.getByRole("dialog", { name: "Desk" });
    if (await desksDialog.isVisible().catch(() => false)) {
      const closeButton = desksDialog.getByRole("button", { name: /^Close$/ });
      if (await closeButton.isVisible().catch(() => false)) {
        await closeButton.click({ force: true });
      }
    }

    await page
      .getByRole("button", { name: /Basket \$|Basket $/i })
      .first()
      .click({ force: true });
    const livePriceDialog = page.getByRole("dialog", { name: "Basket" });
    await expect(livePriceDialog).toBeVisible();
    await expect(livePriceDialog.getByText(/\$\d+\/mo/).first()).toBeVisible();
    await expect(livePriceDialog.getByRole("link", { name: "Checkout" }).first()).toBeVisible();

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    expect(hasOverflow).toBe(false);

    await page.getByRole("link", { name: "Checkout" }).last().click({ force: true });
    await expect(page).toHaveURL(/\/summary\?cycle=monthly$/);
    await expect(page.getByText(/Review your Monis setup before rent/i)).toBeVisible();
  });
});
