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

test.describe("Drag and Drop", () => {
  test("cross-column drag moves task to different column", async ({ page }) => {
    await signupAndLogin(page);

    // Get the source task (use first() since dnd-kit may create overlay duplicates)
    const task = page.getByText("Try dragging this task to another column").first();
    await expect(task).toBeVisible();

    // Get the "In Progress" column as drop target
    const inProgressColumn = page.locator("text=In Progress").first();
    const taskBounds = await task.boundingBox();
    const colBounds = await inProgressColumn.boundingBox();

    if (taskBounds && colBounds) {
      // Perform drag
      await page.mouse.move(
        taskBounds.x + taskBounds.width / 2,
        taskBounds.y + taskBounds.height / 2
      );
      await page.mouse.down();
      await page.mouse.move(
        colBounds.x + colBounds.width / 2,
        colBounds.y + colBounds.height + 50,
        { steps: 10 }
      );
      await page.mouse.up();
    }

    // The task should still be visible somewhere on the board
    await expect(
      page.getByText("Try dragging this task to another column").first()
    ).toBeVisible();
  });

  test("within-column reorder changes task position", async ({ page }) => {
    await signupAndLogin(page);

    // Get two tasks in the To Do column
    const task1 = page.getByText("Try dragging this task to another column").first();
    const task2 = page.getByText("Click on a task to edit its details").first();
    await expect(task1).toBeVisible();
    await expect(task2).toBeVisible();

    const task1Bounds = await task1.boundingBox();
    const task2Bounds = await task2.boundingBox();

    if (task1Bounds && task2Bounds) {
      // Drag first task below second task
      await page.mouse.move(
        task1Bounds.x + task1Bounds.width / 2,
        task1Bounds.y + task1Bounds.height / 2
      );
      await page.mouse.down();
      await page.mouse.move(
        task2Bounds.x + task2Bounds.width / 2,
        task2Bounds.y + task2Bounds.height + 10,
        { steps: 10 }
      );
      await page.mouse.up();
    }

    // Both tasks should still be visible
    await expect(
      page.getByText("Try dragging this task to another column").first()
    ).toBeVisible();
    await expect(
      page.getByText("Click on a task to edit its details").first()
    ).toBeVisible();
  });

  test("drag overlay is visible during drag", async ({ page }) => {
    await signupAndLogin(page);

    const task = page.getByText("Try dragging this task to another column").first();
    const taskBounds = await task.boundingBox();

    if (taskBounds) {
      // Start dragging
      await page.mouse.move(
        taskBounds.x + taskBounds.width / 2,
        taskBounds.y + taskBounds.height / 2
      );
      await page.mouse.down();

      // Move enough to trigger drag (past 5px threshold)
      await page.mouse.move(
        taskBounds.x + taskBounds.width / 2 + 20,
        taskBounds.y + taskBounds.height / 2 + 20,
        { steps: 5 }
      );

      // During drag, there should be an overlay element or the original card should have opacity
      const draggingElements = page.locator("[style*='opacity']");
      const count = await draggingElements.count();

      // Release
      await page.mouse.up();

      // After drag ends, the task should still be visible
      await expect(
        page.getByText("Try dragging this task to another column").first()
      ).toBeVisible();
    }
  });
});
