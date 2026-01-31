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

test.describe("Task CRUD", () => {
  test("create task appears in column", async ({ page }) => {
    await signupAndLogin(page);

    // Click "Add Task" button in the first column
    const addTaskBtn = page.getByRole("button", { name: "Add Task" }).first();
    await addTaskBtn.click();

    // Fill in task title textarea
    const taskInput = page.getByPlaceholder("Task title…");
    await taskInput.fill("New Test Task");
    await taskInput.press("Enter");

    await expect(page.getByText("New Test Task")).toBeVisible();
  });

  test("click task opens detail modal", async ({ page }) => {
    await signupAndLogin(page);

    // Click on one of the sample tasks
    await page.getByText("Try dragging this task to another column").click();

    // Modal should be visible with task title in input
    await expect(
      page.getByPlaceholder("Task title").locator("visible=true")
    ).toHaveValue("Try dragging this task to another column");
  });

  test("edit task title in modal", async ({ page }) => {
    await signupAndLogin(page);

    // Open a task
    await page.getByText("Try dragging this task to another column").click();

    // Edit title
    const titleInput = page.getByPlaceholder("Task title");
    await titleInput.clear();
    await titleInput.fill("Updated Task Title");
    await titleInput.blur();

    // Close modal
    await page.keyboard.press("Escape");
    await expect(page.getByText("Updated Task Title")).toBeVisible();
  });

  test("add description to task", async ({ page }) => {
    await signupAndLogin(page);

    // Open a task
    await page.getByText("Try dragging this task to another column").click();

    // Add description
    const descInput = page.getByPlaceholder("Add a description...");
    await descInput.fill("This is a test description");
    await descInput.blur();

    // Close and reopen to verify persistence
    await page.keyboard.press("Escape");
    await page.getByText("Try dragging this task to another column").click();
    await expect(page.getByPlaceholder("Add a description...")).toHaveValue(
      "This is a test description"
    );
  });

  test("add label to task", async ({ page }) => {
    await signupAndLogin(page);

    // Open a task
    await page.getByText("Try dragging this task to another column").click();

    // Add a label
    const labelInput = page.getByPlaceholder("Label name");
    await labelInput.fill("Priority");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    // Label should appear (matches both modal badge and card badge)
    await expect(page.getByText("Priority").first()).toBeVisible();
  });

  test("delete task removes it from column", async ({ page }) => {
    await signupAndLogin(page);

    // Open a task from the "Done" column
    await page.getByText("Create your account").click();

    // Click delete
    await page.getByText("Delete task").click();

    // Confirm deletion
    await page.getByRole("button", { name: "Delete", exact: true }).click();

    // Task should be gone
    await expect(page.getByText("Create your account")).not.toBeVisible();
  });
});
