import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskCard } from "./TaskCard";
import { useUIStore } from "../../stores/uiStore";
import { resetAllStores } from "../../test/helpers";
import type { Task } from "../../types";
import { format, subDays } from "date-fns";

// Mock @dnd-kit/sortable
vi.mock("@dnd-kit/sortable", () => ({
  useSortable: () => ({
    attributes: { role: "button", tabIndex: 0 },
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
}));

// Mock @dnd-kit/utilities
vi.mock("@dnd-kit/utilities", () => ({
  CSS: {
    Transform: {
      toString: () => null,
    },
  },
}));

beforeEach(() => {
  resetAllStores();
});

function createTask(overrides?: Partial<Task>): Task {
  return {
    id: "task-1",
    columnId: "col-1",
    boardId: "board-1",
    title: "Test Task",
    description: "",
    labels: [],
    dueDate: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("TaskCard", () => {
  it("renders task title", () => {
    render(<TaskCard task={createTask({ title: "My Important Task" })} />);
    expect(screen.getByText("My Important Task")).toBeInTheDocument();
  });

  it("renders label badges when labels exist", () => {
    const task = createTask({
      labels: [
        { id: "l1", name: "Bug", color: "#EF4444" },
        { id: "l2", name: "Urgent", color: "#F97316" },
      ],
    });
    render(<TaskCard task={task} />);
    expect(screen.getByText("Bug")).toBeInTheDocument();
    expect(screen.getByText("Urgent")).toBeInTheDocument();
  });

  it("renders due date when set", () => {
    const task = createTask({ dueDate: "2024-01-15" });
    render(<TaskCard task={task} />);
    expect(screen.getByText("Jan 15")).toBeInTheDocument();
  });

  it("applies overdue styling for past due dates", () => {
    const pastDate = format(subDays(new Date(), 3), "yyyy-MM-dd");
    const task = createTask({ dueDate: pastDate });
    const { container } = render(<TaskCard task={task} />);
    const dueDateEl = container.querySelector(".text-red-600");
    expect(dueDateEl).toBeInTheDocument();
  });

  it("opens task detail on click", async () => {
    const user = userEvent.setup();
    render(<TaskCard task={createTask({ id: "task-42" })} />);

    await user.click(screen.getByText("Test Task"));
    expect(useUIStore.getState().taskDetailId).toBe("task-42");
  });

  it("has drag attributes from useSortable", () => {
    render(<TaskCard task={createTask()} />);
    const card = screen.getByText("Test Task").closest("[role='button']");
    expect(card).toBeInTheDocument();
  });

  it("does not render labels section when empty", () => {
    const task = createTask({ labels: [] });
    const { container } = render(<TaskCard task={task} />);
    // No Badge elements should be rendered
    expect(container.querySelectorAll("[class*='badge']").length).toBe(0);
  });
});
