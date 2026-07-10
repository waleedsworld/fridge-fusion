import { test, expect } from "@playwright/test";

// End-to-end smoke tests that drive the built production bundle in a real
// browser. They cover the critical public flows: the landing page renders, the
// core marketing/product sections are present, auth navigation works, and the
// SPA router handles unknown routes with a 404 page.

test.describe("Fridge-to-Feast landing page", () => {
  test("loads with the correct document title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Fridge-to-Feast/i);
  });

  test("renders the hero and key marketing sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Introducing Fridge-to-Feast")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Culinary Magic in Three Steps" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Choose Your Plan" })
    ).toBeVisible();
  });

  test("shows the upload entry point for generating a recipe", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Upload your fridge photo" })
    ).toBeVisible();
  });

  test("navigates to the auth page from the Sign In button", async ({
    page,
  }) => {
    await page.goto("/");
    // Anonymous visitors see a Sign In button in the top-right.
    await page.getByRole("button", { name: "Sign In", exact: true }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await expect(
      page.getByRole("heading", { name: "Fridge-to-Feast" })
    ).toBeVisible();
  });

  test("serves a 404 page for unknown routes", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await expect(
      page.getByRole("heading", { name: "404" })
    ).toBeVisible();
    await expect(page.getByText("Oops! Page not found")).toBeVisible();
    await expect(page.getByRole("link", { name: "Return to Home" })).toHaveAttribute(
      "href",
      "/"
    );
  });
});
