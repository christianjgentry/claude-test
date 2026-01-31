import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test.describe("Auth", () => {
  test("signup flow creates account and shows welcome board", async ({ page }) => {
    // Default page shows login form, switch to signup
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByText("Create account")).toBeVisible();

    // Fill signup form
    await page.getByLabel("Display name").fill("Test User");
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign up" }).click();

    // Should see the main app with welcome board
    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();
    // Should see default columns
    await expect(page.getByText("To Do")).toBeVisible();
    await expect(page.getByText("In Progress")).toBeVisible();
    await expect(page.getByText("Done")).toBeVisible();
  });

  test("login with valid credentials", async ({ page }) => {
    // First create an account
    await page.getByRole("button", { name: "Sign up" }).click();
    await page.getByLabel("Display name").fill("Test User");
    await page.getByLabel("Email").fill("login@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();

    // Logout
    await page.getByRole("button", { name: "Log out" }).click();

    // Should be on login form by default
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();

    // Login
    await page.getByLabel("Email").fill("login@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();
  });

  test("login with wrong password shows error", async ({ page }) => {
    // First create an account
    await page.getByRole("button", { name: "Sign up" }).click();
    await page.getByLabel("Display name").fill("Test User");
    await page.getByLabel("Email").fill("wrong@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();

    // Logout
    await page.getByRole("button", { name: "Log out" }).click();

    // Login with wrong password (already on login form)
    await page.getByLabel("Email").fill("wrong@example.com");
    await page.getByLabel("Password").fill("wrongpassword");
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page.locator("form").getByText("Incorrect password")).toBeVisible();
  });

  test("logout redirects to auth page", async ({ page }) => {
    // Signup first
    await page.getByRole("button", { name: "Sign up" }).click();
    await page.getByLabel("Display name").fill("Test User");
    await page.getByLabel("Email").fill("logout@example.com");
    await page.getByLabel("Password").fill("password123");
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();

    // Logout
    await page.getByRole("button", { name: "Log out" }).click();

    // Should be on auth page (login form by default)
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  });

  test("can switch between login and signup forms", async ({ page }) => {
    // Should start on login form
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();

    // Switch to signup
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page.getByText("Create account")).toBeVisible();

    // Switch back to login
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  });
});
