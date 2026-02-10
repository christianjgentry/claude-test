import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "./authStore";
import { useBoardStore } from "./boardStore";
import { useUIStore } from "./uiStore";
import { resetAllStores, seedUser, seedBoard, seedTask } from "../test/helpers";

beforeEach(() => {
  resetAllStores();
});

describe("exitDevMode", () => {
  it("deletes all boards/columns/tasks owned by the dev user", () => {
    const devUser = seedUser({ email: "dev@test.com", displayName: "Dev User" });
    useAuthStore.setState({ isDevMode: true });

    const { board, columns } = seedBoard(devUser.id, { title: "Dev Board" });
    const task = seedTask(columns[0].id, board.id, { title: "Dev Task" });

    useAuthStore.getState().exitDevMode();

    const boardState = useBoardStore.getState();
    expect(boardState.boards[board.id]).toBeUndefined();
    expect(boardState.columns[columns[0].id]).toBeUndefined();
    expect(boardState.columns[columns[1].id]).toBeUndefined();
    expect(boardState.columns[columns[2].id]).toBeUndefined();
    expect(boardState.tasks[task.id]).toBeUndefined();
  });

  it("removes the dev user record from authStore", () => {
    const devUser = seedUser({ email: "dev@test.com", displayName: "Dev User" });
    useAuthStore.setState({ isDevMode: true });

    useAuthStore.getState().exitDevMode();

    const authState = useAuthStore.getState();
    expect(authState.users[devUser.id]).toBeUndefined();
    expect(Object.keys(authState.users)).toHaveLength(0);
  });

  it("resets isDevMode to false, currentUserId to null, activeBoardId to null", () => {
    const devUser = seedUser({ email: "dev@test.com", displayName: "Dev User" });
    useAuthStore.setState({ isDevMode: true });
    const { board } = seedBoard(devUser.id);
    useUIStore.setState({ activeBoardId: board.id });

    useAuthStore.getState().exitDevMode();

    expect(useAuthStore.getState().isDevMode).toBe(false);
    expect(useAuthStore.getState().currentUserId).toBeNull();
    expect(useUIStore.getState().activeBoardId).toBeNull();
  });

  it("resets taskDetailId to null", () => {
    const devUser = seedUser({ email: "dev@test.com", displayName: "Dev User" });
    useAuthStore.setState({ isDevMode: true });
    useUIStore.setState({ taskDetailId: "some-task-id" });

    useAuthStore.getState().exitDevMode();

    expect(useUIStore.getState().taskDetailId).toBeNull();
  });

  it("does not delete data belonging to other users", () => {
    // Create a real user with data
    const realUser = seedUser({ email: "real@test.com", displayName: "Real User" });
    const { board: realBoard, columns: realColumns } = seedBoard(realUser.id, {
      title: "Real Board",
    });
    const realTask = seedTask(realColumns[0].id, realBoard.id, {
      title: "Real Task",
    });

    // Create a dev user with data
    const devUser = seedUser({ email: "dev@test.com", displayName: "Dev User" });
    useAuthStore.setState({ isDevMode: true });
    const { board: devBoard, columns: devColumns } = seedBoard(devUser.id, {
      title: "Dev Board",
    });
    seedTask(devColumns[0].id, devBoard.id, { title: "Dev Task" });

    useAuthStore.getState().exitDevMode();

    // Real user data should still exist
    const boardState = useBoardStore.getState();
    expect(boardState.boards[realBoard.id]).toBeDefined();
    expect(boardState.boards[realBoard.id].title).toBe("Real Board");
    expect(boardState.columns[realColumns[0].id]).toBeDefined();
    expect(boardState.tasks[realTask.id]).toBeDefined();

    // Real user should still exist in auth
    const authState = useAuthStore.getState();
    expect(authState.users[realUser.id]).toBeDefined();

    // Dev user data should be gone
    expect(boardState.boards[devBoard.id]).toBeUndefined();
    expect(authState.users[devUser.id]).toBeUndefined();
  });

  it("handles multiple boards for the dev user", () => {
    const devUser = seedUser({ email: "dev@test.com", displayName: "Dev User" });
    useAuthStore.setState({ isDevMode: true });

    const { board: board1, columns: cols1 } = seedBoard(devUser.id, {
      title: "Board 1",
    });
    const { board: board2, columns: cols2 } = seedBoard(devUser.id, {
      title: "Board 2",
    });
    seedTask(cols1[0].id, board1.id, { title: "Task 1" });
    seedTask(cols2[1].id, board2.id, { title: "Task 2" });

    useAuthStore.getState().exitDevMode();

    const boardState = useBoardStore.getState();
    expect(Object.keys(boardState.boards)).toHaveLength(0);
    expect(Object.keys(boardState.columns)).toHaveLength(0);
    expect(Object.keys(boardState.tasks)).toHaveLength(0);
  });

  it("still resets isDevMode when currentUserId is null", () => {
    useAuthStore.setState({ currentUserId: null, isDevMode: true });

    // Should not throw
    useAuthStore.getState().exitDevMode();

    expect(useAuthStore.getState().isDevMode).toBe(false);
    expect(useAuthStore.getState().currentUserId).toBeNull();
  });
});

describe("deleteAllUserData", () => {
  it("removes all boards, columns, and tasks for a given userId", () => {
    const user = seedUser();
    const { board, columns } = seedBoard(user.id);
    const task = seedTask(columns[0].id, board.id);

    useBoardStore.getState().deleteAllUserData(user.id);

    const state = useBoardStore.getState();
    expect(state.boards[board.id]).toBeUndefined();
    expect(state.columns[columns[0].id]).toBeUndefined();
    expect(state.tasks[task.id]).toBeUndefined();
  });

  it("does nothing when userId has no boards", () => {
    const user = seedUser();
    const { board } = seedBoard(user.id);

    // Delete data for a non-existent user
    useBoardStore.getState().deleteAllUserData("non-existent-user");

    // Original data should be intact
    expect(useBoardStore.getState().boards[board.id]).toBeDefined();
  });
});
