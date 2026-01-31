import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskDetailModal } from "./TaskDetailModal";
import { useBoardStore } from "../../stores/boardStore";
import { useUIStore } from "../../stores/uiStore";
import { resetAllStores, seedUser, seedBoard, seedTask } from "../../test/helpers";

// Mock react-hot-toast
vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn(), success: vi.fn() },
}));

beforeEach(() => {
  resetAllStores();
});

function setupTaskInModal() {
  const user = seedUser();
  const { board, columns } = seedBoard(user.id);
  const task = seedTask(columns[0].id, board.id, {
    title: "Test Task",
    description: "Test description",
    labels: [{ id: "l1", name: "Bug", color: "#EF4444" }],
  });
  useUIStore.getState().openTaskDetail(task.id);
  return { task, columns, board };
}

describe("TaskDetailModal", () => {
  it("renders task details when open", () => {
    setupTaskInModal();
    render(<TaskDetailModal />);

    expect(screen.getByDisplayValue("Test Task")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Test description")).toBeInTheDocument();
    expect(screen.getByText("Bug")).toBeInTheDocument();
  });

  it("edits title on blur", async () => {
    const { task } = setupTaskInModal();
    const user = userEvent.setup();
    render(<TaskDetailModal />);

    const titleInput = screen.getByDisplayValue("Test Task");
    await user.clear(titleInput);
    await user.type(titleInput, "Updated Title");
    await user.tab(); // triggers blur

    expect(useBoardStore.getState().tasks[task.id].title).toBe("Updated Title");
  });

  it("edits description on blur", async () => {
    const { task } = setupTaskInModal();
    const user = userEvent.setup();
    render(<TaskDetailModal />);

    const descTextarea = screen.getByDisplayValue("Test description");
    await user.clear(descTextarea);
    await user.type(descTextarea, "New description");
    await user.tab(); // triggers blur

    expect(useBoardStore.getState().tasks[task.id].description).toBe(
      "New description"
    );
  });

  it("adds a label", async () => {
    const { task } = setupTaskInModal();
    const user = userEvent.setup();
    render(<TaskDetailModal />);

    const labelInput = screen.getByPlaceholderText("Label name");
    await user.type(labelInput, "Feature");
    await user.click(screen.getByRole("button", { name: "Add" }));

    const labels = useBoardStore.getState().tasks[task.id].labels;
    expect(labels).toHaveLength(2);
    expect(labels[1].name).toBe("Feature");
  });

  it("deletes task with confirmation", async () => {
    const { task } = setupTaskInModal();
    const user = userEvent.setup();
    render(<TaskDetailModal />);

    // Click delete button
    await user.click(screen.getByText("Delete task"));

    // Confirm deletion
    const deleteBtn = screen.getByRole("button", { name: "Delete" });
    await user.click(deleteBtn);

    expect(useBoardStore.getState().tasks[task.id]).toBeUndefined();
    expect(useUIStore.getState().taskDetailId).toBeNull();
  });

  it("closes modal via X button", async () => {
    setupTaskInModal();
    const user = userEvent.setup();
    render(<TaskDetailModal />);

    // The X button is rendered by Modal component (it has no title so it's absolutely positioned)
    const buttons = screen.getAllByRole("button");
    // The first button in the modal should be the close (X) button
    const closeButton = buttons.find((btn) => {
      const svg = btn.querySelector("svg");
      return svg && btn.classList.contains("absolute");
    });
    // Fallback: just find the close icon button
    if (closeButton) {
      await user.click(closeButton);
    } else {
      // Click the first button that's positioned as close
      const allBtns = screen.getAllByRole("button");
      // The X close button is the one that's not "Add", "Delete task", etc
      const xBtn = allBtns.find(
        (btn) =>
          !btn.textContent?.includes("Add") &&
          !btn.textContent?.includes("Delete") &&
          btn.querySelector("svg")
      );
      if (xBtn) await user.click(xBtn);
    }

    expect(useUIStore.getState().taskDetailId).toBeNull();
  });

  it("closes modal on Escape key", async () => {
    setupTaskInModal();
    const user = userEvent.setup();
    render(<TaskDetailModal />);

    await user.keyboard("{Escape}");
    expect(useUIStore.getState().taskDetailId).toBeNull();
  });
});
