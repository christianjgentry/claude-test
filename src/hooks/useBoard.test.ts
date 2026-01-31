import { describe, it, expect, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useBoard } from "./useBoard";
import { resetAllStores, seedUser, seedBoard, seedTask } from "../test/helpers";
import { useBoardStore } from "../stores/boardStore";
import { useUIStore } from "../stores/uiStore";

beforeEach(() => {
  resetAllStores();
});

describe("useBoard", () => {
  describe("userBoards", () => {
    it("filters boards by current userId", () => {
      const user = seedUser({ id: "user-1" });
      seedBoard(user.id, { title: "User Board" });

      // Seed a board for a different user (directly in store)
      useBoardStore.getState().createBoard("other-user", "Other Board");

      const { result } = renderHook(() => useBoard());
      expect(result.current.userBoards).toHaveLength(1);
      expect(result.current.userBoards[0].title).toBe("User Board");
    });

    it("returns empty array when no boards exist", () => {
      seedUser({ id: "user-1" });
      const { result } = renderHook(() => useBoard());
      expect(result.current.userBoards).toHaveLength(0);
    });
  });

  describe("activeBoard", () => {
    it("returns board matching activeBoardId", () => {
      const user = seedUser();
      const { board } = seedBoard(user.id, { title: "Active Board" });
      useUIStore.getState().setActiveBoard(board.id);

      const { result } = renderHook(() => useBoard());
      expect(result.current.activeBoard).not.toBeNull();
      expect(result.current.activeBoard?.title).toBe("Active Board");
    });

    it("returns null when no active board set", () => {
      seedUser();
      useUIStore.getState().setActiveBoard(null);

      const { result } = renderHook(() => useBoard());
      expect(result.current.activeBoard).toBeNull();
    });
  });

  describe("activeColumns", () => {
    it("returns columns in columnOrder sequence", () => {
      const user = seedUser();
      const { board } = seedBoard(user.id);
      useUIStore.getState().setActiveBoard(board.id);

      const { result } = renderHook(() => useBoard());
      expect(result.current.activeColumns).toHaveLength(3);
      expect(result.current.activeColumns[0].title).toBe("To Do");
      expect(result.current.activeColumns[1].title).toBe("In Progress");
      expect(result.current.activeColumns[2].title).toBe("Done");
    });

    it("returns empty array for board with no columns", () => {
      seedUser();
      useUIStore.getState().setActiveBoard(null);

      const { result } = renderHook(() => useBoard());
      expect(result.current.activeColumns).toHaveLength(0);
    });
  });

  describe("getTasksForColumn", () => {
    it("returns tasks in correct order from taskIds", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      seedTask(columns[0].id, board.id, { title: "First" });
      seedTask(columns[0].id, board.id, { title: "Second" });

      const { result } = renderHook(() => useBoard());
      const tasks = result.current.getTasksForColumn(columns[0].id);
      expect(tasks).toHaveLength(2);
      expect(tasks[0].title).toBe("First");
      expect(tasks[1].title).toBe("Second");
    });
  });
});
