import { useAuthStore } from "../stores/authStore";
import { useBoardStore } from "../stores/boardStore";
import { useUIStore } from "../stores/uiStore";
import type { Board, Column, Task, User } from "../types";
import { generateId } from "../utils/id";

/**
 * Reset all Zustand stores to their initial state.
 * Call in beforeEach to ensure test isolation.
 */
export function resetAllStores() {
  useAuthStore.setState({
    users: {},
    currentUserId: null,
    isDevMode: false,
  });
  useBoardStore.setState({
    boards: {},
    columns: {},
    tasks: {},
  });
  useUIStore.setState({
    activeBoardId: null,
    sidebarOpen: true,
    taskDetailId: null,
    viewMode: "kanban",
  });
}

/**
 * Seed a user directly into the auth store (bypasses async signup).
 */
export function seedUser(overrides?: Partial<User>): User {
  const user: User = {
    id: overrides?.id ?? generateId(),
    email: overrides?.email ?? "test@example.com",
    displayName: overrides?.displayName ?? "Test User",
    passwordHash: overrides?.passwordHash ?? "fakehash123",
    createdAt: overrides?.createdAt ?? new Date().toISOString(),
  };

  useAuthStore.setState((s) => ({
    users: { ...s.users, [user.id]: user },
    currentUserId: user.id,
  }));

  return user;
}

/**
 * Seed a board with default columns directly into the board store.
 */
export function seedBoard(
  userId: string,
  overrides?: Partial<Board>
): { board: Board; columns: Column[] } {
  const boardId = overrides?.id ?? generateId();
  const now = new Date().toISOString();

  const col1: Column = { id: generateId(), boardId, title: "To Do", taskIds: [] };
  const col2: Column = { id: generateId(), boardId, title: "In Progress", taskIds: [] };
  const col3: Column = { id: generateId(), boardId, title: "Done", taskIds: [] };
  const cols = [col1, col2, col3];

  const board: Board = {
    id: boardId,
    userId,
    title: overrides?.title ?? "Test Board",
    columnOrder: cols.map((c) => c.id),
    createdAt: overrides?.createdAt ?? now,
    updatedAt: overrides?.updatedAt ?? now,
  };

  const columnsMap: Record<string, Column> = {};
  for (const col of cols) {
    columnsMap[col.id] = col;
  }

  useBoardStore.setState((s) => ({
    boards: { ...s.boards, [board.id]: board },
    columns: { ...s.columns, ...columnsMap },
  }));

  useUIStore.setState({ activeBoardId: board.id });

  return { board, columns: cols };
}

/**
 * Seed a task into a specific column.
 */
export function seedTask(
  columnId: string,
  boardId: string,
  overrides?: Partial<Task>
): Task {
  const taskId = overrides?.id ?? generateId();
  const now = new Date().toISOString();

  const task: Task = {
    id: taskId,
    columnId,
    boardId,
    title: overrides?.title ?? "Test Task",
    description: overrides?.description ?? "",
    labels: overrides?.labels ?? [],
    dueDate: overrides?.dueDate ?? null,
    createdAt: overrides?.createdAt ?? now,
    updatedAt: overrides?.updatedAt ?? now,
  };

  useBoardStore.setState((s) => {
    const col = s.columns[columnId];
    if (!col) return { tasks: { ...s.tasks, [task.id]: task } };
    return {
      tasks: { ...s.tasks, [task.id]: task },
      columns: {
        ...s.columns,
        [columnId]: { ...col, taskIds: [...col.taskIds, task.id] },
      },
    };
  });

  return task;
}
