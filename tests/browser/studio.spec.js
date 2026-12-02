import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("checkout: an empty demo bag cannot create an order", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Complete Demo Checkout", exact: true })
    .click();

  await expect(page.locator("#checkout-message")).toHaveText(
    "Your demo bag is empty. Add a shirt before checkout.",
  );
  await expect(page.locator("#checkout-confirmation")).toBeHidden();
  expect(
    await page.evaluate(() => localStorage.getItem("pureform-demo-order")),
  ).toBeNull();
});

test("checkout: totals multiple items and shows a confirmation", async ({
  page,
}) => {
  await page.goto("/");

  for (const size of ["M", "M", "L"]) {
    await page.locator(`input[name="size"][value="${size}"]`).check();
    await page
      .getByRole("button", { name: "Add to demo bag", exact: true })
      .click();
  }

  await expect(page.locator("#checkout-quantity")).toHaveText("Quantity: 3");
  await expect(page.locator("#checkout-total")).toHaveText("Total: $84.00 USD");
  await page
    .getByRole("button", { name: "Complete Demo Checkout", exact: true })
    .click();

  await expect(page.locator("#checkout-confirmation")).toBeVisible();
  await expect(page.locator("#order-total")).toHaveText(
    "Order total: $84.00 USD",
  );
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("checkout: saved confirmation survives refresh with the same reference", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('input[name="size"][value="M"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Complete Demo Checkout", exact: true })
    .click();

  const reference = await page.locator("#order-reference").textContent();
  await expect(page.locator("#order-total")).toHaveText(
    "Order total: $28.00 USD",
  );

  await page.reload();

  await expect(page.locator("#checkout-confirmation")).toBeVisible();
  await expect(page.locator("#order-reference")).toHaveText(reference);
  await expect(page.locator("#order-total")).toHaveText(
    "Order total: $28.00 USD",
  );
  await expect(page.locator("#checkout-quantity")).toHaveText("Quantity: 1");
  await expect(page.locator("#checkout-total")).toHaveText("Total: $28.00 USD");
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("checkout: clearing a saved demo order removes its confirmation and storage", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('input[name="size"][value="L"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Complete Demo Checkout", exact: true })
    .click();

  await page
    .getByRole("button", { name: "Clear Demo Order", exact: true })
    .click();

  await expect(page.locator("#checkout-confirmation")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Complete Demo Checkout", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("pureform-demo-order")),
  ).toBeNull();
});

test("negative: choosing no size explains the problem and keeps the bag empty", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#size-error")).toBeVisible();
  await expect(page.locator("#size-error")).not.toBeEmpty();
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("positive: a shopper can choose sizes, add items, and empty the demo bag", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('input[name="size"][value="M"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("1");
  await expect(page.locator("#bag-status")).toContainText("M");
  await page.locator('input[name="size"][value="L"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("2");
  await page
    .getByRole("button", { name: "Empty demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("0");
  await page.reload();
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("consistency: each optional style goal reveals its matching suggestion", async ({
  page,
}) => {
  await page.goto("/");
  const suggestion = page.locator("#style-goal-suggestion");

  await page.getByLabel("Keep my outfit simple").check();
  await expect(suggestion).toHaveText(
    "Try the white tee with denim for a simple outfit.",
  );
  await page.getByLabel("Match this with clothes I own").check();
  await expect(suggestion).toHaveText(
    "Try the white tee with a layer you already own to build around your wardrobe.",
  );
});

test("consistency: shopping works when no optional style goal is chosen", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator('input[name="style-goal"]:checked')).toHaveCount(0);
  await expect(page.locator("#style-goal-suggestion")).toBeHidden();
  await page.locator('input[name="size"][value="M"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("1");
  await expect(page.locator("#bag-status")).toContainText("M");
});

test("keyboard: the skip link reaches main and the size controls work without a mouse", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip/i });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  // Focus a native radio, then use its real keyboard behavior and the next control.
  await page.locator('input[name="size"][value="S"]').focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('input[name="size"][value="M"]')).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Add to demo bag", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#bag-count")).toHaveText("1");
});

for (const route of [
  "/",
  "/styleguide.html",
  "/studio.html",
  "/research.html",
]) {
  test(`page integrity and automated accessibility: ${route}`, async ({
    page,
  }) => {
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("response", (response) => {
      if (
        response.url().startsWith("http://127.0.0.1:5174") &&
        response.status() >= 400
      ) {
        failures.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    const brokenImages = await page
      .locator("img")
      .evaluateAll((images) =>
        images
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.src),
      );
    expect(brokenImages).toEqual([]);
    const links = await page
      .locator("a[href]")
      .evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href")),
      );
    for (const href of links) {
      if (href.startsWith("#")) {
        expect(
          await page.locator(`[id="${href.slice(1)}"]`).count(),
          href,
        ).toBeGreaterThan(0);
      } else if (!/^(https?:|mailto:)/.test(href)) {
        const response = await page.request.get(new URL(href, page.url()).href);
        expect(response.ok(), href).toBeTruthy();
      }
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    expect(failures).toEqual([]);
  });

  test(`narrow screen: readable page without horizontal overflow ${route}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
    await expect(page.getByRole("main")).toBeVisible();
  });
}
