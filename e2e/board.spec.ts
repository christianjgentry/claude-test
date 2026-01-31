import { test, expect } from "@playwright/test";

async function signupAndLogin(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  // Default page shows login form, switch to signup
  await page.getByRole("button", { name: "Sign up" }).click();
  await page.getByLabel("Display name").fill("Test User");
  await page.getByLabel("Email").fill(`user-${Date.now()}@example.com`);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();
}

test.describe("Board Management", () => {
  test("new board has default columns: To Do, In Progress, Done", async ({ page }) => {
    await signupAndLogin(page);
    await expect(page.getByText("To Do")).toBeVisible();
    await expect(page.getByText("In Progress")).toBeVisible();
    await expect(page.getByText("Done")).toBeVisible();
  });

  test("create new board appears in sidebar", async ({ page }) => {
    await signupAndLogin(page);

    // Click "Create New Board" button in sidebar
    await page.getByRole("button", { name: "Create New Board" }).click();

    // Fill in the board name inline input
    const boardInput = page.getByPlaceholder("Board name…");
    await boardInput.fill("Second Board");
    await boardInput.press("Enter");

    // New board should appear in the sidebar
    await expect(page.getByRole("heading", { name: "Second Board" })).toBeVisible();
  });

  test("switch boards changes active board", async ({ page }) => {
    await signupAndLogin(page);

    // Create another board
    await page.getByRole("button", { name: "Create New Board" }).click();
    const boardInput = page.getByPlaceholder("Board name…");
    await boardInput.fill("Second Board");
    await boardInput.press("Enter");

    // Should switch to new board automatically — switch back to first board via sidebar button
    await page.getByRole("button", { name: "My First Board" }).click();
    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();
  });

  test("rename board updates title", async ({ page }) => {
    await signupAndLogin(page);

    // Open board settings
    await page.getByLabel("Board settings").click();

    // Rename board via Board Name input
    const titleInput = page.getByLabel("Board Name");
    await titleInput.clear();
    await titleInput.fill("Renamed Board");
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByRole("heading", { name: "Renamed Board" })).toBeVisible();
  });

  test("delete board removes it from sidebar", async ({ page }) => {
    await signupAndLogin(page);

    // Create a second board first
    await page.getByRole("button", { name: "Create New Board" }).click();
    const boardInput = page.getByPlaceholder("Board name…");
    await boardInput.fill("Board To Keep");
    await boardInput.press("Enter");

    // Switch back to first board via sidebar button
    await page.getByRole("button", { name: "My First Board" }).click();
    await expect(page.getByRole("heading", { name: "My First Board" })).toBeVisible();

    // Open settings and delete board
    await page.getByLabel("Board settings").click();
    await page.getByText("Delete Board").click();
    // Confirm deletion
    await expect(page.getByText("Are you sure?")).toBeVisible();
    await page.getByRole("button", { name: "Delete" }).click();

    // "My First Board" should be gone from sidebar
    await expect(page.getByRole("button", { name: "My First Board" })).not.toBeVisible();
  });

  test("add column appears in board", async ({ page }) => {
    await signupAndLogin(page);

    // Click "Add Column" button
    await page.getByRole("button", { name: "Add Column" }).click();

    // Fill in column name
    const colInput = page.getByPlaceholder("Column title…");
    await colInput.fill("Testing");
    await colInput.press("Enter");

    await expect(page.getByText("Testing")).toBeVisible();
  });
});
