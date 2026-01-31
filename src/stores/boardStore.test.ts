import { describe, it, expect, beforeEach } from "vitest";
import { useBoardStore } from "./boardStore";
import { resetAllStores, seedUser, seedBoard, seedTask } from "../test/helpers";

beforeEach(() => {
  resetAllStores();
});

describe("boardStore", () => {
  it("has correct initial state", () => {
    const state = useBoardStore.getState();
    expect(state.boards).toEqual({});
    expect(state.columns).toEqual({});
    expect(state.tasks).toEqual({});
  });

  describe("createBoard", () => {
    it("adds board with default columns", () => {
      const boardId = useBoardStore.getState().createBoard("user-1", "My Board");
      const state = useBoardStore.getState();
      expect(state.boards[boardId]).toBeDefined();
      expect(state.boards[boardId].title).toBe("My Board");
      expect(state.boards[boardId].userId).toBe("user-1");
      expect(state.boards[boardId].columnOrder).toHaveLength(3);
    });

    it("creates default columns: To Do, In Progress, Done", () => {
      const boardId = useBoardStore.getState().createBoard("user-1", "My Board");
      const state = useBoardStore.getState();
      const colTitles = state.boards[boardId].columnOrder.map(
        (colId) => state.columns[colId].title
      );
      expect(colTitles).toEqual(["To Do", "In Progress", "Done"]);
    });
  });

  describe("updateBoard", () => {
    it("updates board title", () => {
      const boardId = useBoardStore.getState().createBoard("user-1", "Old Title");
      useBoardStore.getState().updateBoard(boardId, "New Title");
      expect(useBoardStore.getState().boards[boardId].title).toBe("New Title");
    });
  });

  describe("deleteBoard", () => {
    it("removes board from store", () => {
      const boardId = useBoardStore.getState().createBoard("user-1", "Board");
      useBoardStore.getState().deleteBoard(boardId);
      expect(useBoardStore.getState().boards[boardId]).toBeUndefined();
    });

    it("cascade deletes columns and tasks", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id, { title: "Task 1" });

      useBoardStore.getState().deleteBoard(board.id);
      const state = useBoardStore.getState();
      expect(state.boards[board.id]).toBeUndefined();
      expect(state.columns[columns[0].id]).toBeUndefined();
      expect(state.columns[columns[1].id]).toBeUndefined();
      expect(state.columns[columns[2].id]).toBeUndefined();
      expect(state.tasks[task.id]).toBeUndefined();
    });
  });

  describe("addColumn", () => {
    it("adds column to board", () => {
      const boardId = useBoardStore.getState().createBoard("user-1", "Board");
      const colId = useBoardStore.getState().addColumn(boardId, "New Column");
      const state = useBoardStore.getState();
      expect(state.columns[colId]).toBeDefined();
      expect(state.columns[colId].title).toBe("New Column");
      expect(state.boards[boardId].columnOrder).toContain(colId);
    });
  });

  describe("updateColumn", () => {
    it("updates column title", () => {
      const boardId = useBoardStore.getState().createBoard("user-1", "Board");
      const state = useBoardStore.getState();
      const colId = state.boards[boardId].columnOrder[0];
      useBoardStore.getState().updateColumn(colId, "Renamed");
      expect(useBoardStore.getState().columns[colId].title).toBe("Renamed");
    });
  });

  describe("deleteColumn", () => {
    it("removes column from store", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const colId = columns[0].id;

      useBoardStore.getState().deleteColumn(colId);
      const state = useBoardStore.getState();
      expect(state.columns[colId]).toBeUndefined();
      expect(state.boards[board.id].columnOrder).not.toContain(colId);
    });

    it("cascade deletes tasks in column", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      useBoardStore.getState().deleteColumn(columns[0].id);
      expect(useBoardStore.getState().tasks[task.id]).toBeUndefined();
    });
  });

  describe("addTask", () => {
    it("adds task to column", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const taskId = useBoardStore
        .getState()
        .addTask(columns[0].id, board.id, "New Task");
      const state = useBoardStore.getState();
      expect(state.tasks[taskId]).toBeDefined();
      expect(state.tasks[taskId].title).toBe("New Task");
    });

    it("adds task ID to column's taskIds array", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const taskId = useBoardStore
        .getState()
        .addTask(columns[0].id, board.id, "New Task");
      expect(
        useBoardStore.getState().columns[columns[0].id].taskIds
      ).toContain(taskId);
    });
  });

  describe("updateTask", () => {
    it("updates task properties", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      useBoardStore
        .getState()
        .updateTask(task.id, { title: "Updated Title", description: "New desc" });
      const updated = useBoardStore.getState().tasks[task.id];
      expect(updated.title).toBe("Updated Title");
      expect(updated.description).toBe("New desc");
    });

    it("updates task labels", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      const labels = [{ id: "l1", name: "Bug", color: "#ff0000" }];
      useBoardStore.getState().updateTask(task.id, { labels });
      expect(useBoardStore.getState().tasks[task.id].labels).toEqual(labels);
    });
  });

  describe("deleteTask", () => {
    it("removes task from store", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      useBoardStore.getState().deleteTask(task.id);
      expect(useBoardStore.getState().tasks[task.id]).toBeUndefined();
    });

    it("removes task ID from column's taskIds", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      useBoardStore.getState().deleteTask(task.id);
      expect(
        useBoardStore.getState().columns[columns[0].id].taskIds
      ).not.toContain(task.id);
    });
  });

  describe("moveTask", () => {
    it("inserts task at correct index in destination column", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const existingTask = seedTask(columns[1].id, board.id, { title: "Existing" });
      const movedTask = seedTask(columns[0].id, board.id, { title: "Moved" });

      // Move task to index 0 of destination (before existingTask)
      useBoardStore
        .getState()
        .moveTask(movedTask.id, columns[0].id, columns[1].id, 0);
      const destTaskIds = useBoardStore.getState().columns[columns[1].id].taskIds;
      expect(destTaskIds[0]).toBe(movedTask.id);
      expect(destTaskIds[1]).toBe(existingTask.id);
    });

    it("moves task between columns", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      useBoardStore
        .getState()
        .moveTask(task.id, columns[0].id, columns[1].id, 0);
      const state = useBoardStore.getState();
      expect(state.columns[columns[0].id].taskIds).not.toContain(task.id);
      expect(state.columns[columns[1].id].taskIds).toContain(task.id);
    });

    it("updates task's columnId", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task = seedTask(columns[0].id, board.id);

      useBoardStore
        .getState()
        .moveTask(task.id, columns[0].id, columns[1].id, 0);
      expect(useBoardStore.getState().tasks[task.id].columnId).toBe(
        columns[1].id
      );
    });
  });

  describe("reorderTask", () => {
    it("changes task position in column", () => {
      const user = seedUser();
      const { board, columns } = seedBoard(user.id);
      const task1 = seedTask(columns[0].id, board.id, { title: "Task 1" });
      const task2 = seedTask(columns[0].id, board.id, { title: "Task 2" });
      const task3 = seedTask(columns[0].id, board.id, { title: "Task 3" });

      // Move task at index 0 to index 2
      useBoardStore.getState().reorderTask(columns[0].id, 0, 2);
      const taskIds = useBoardStore.getState().columns[columns[0].id].taskIds;
      expect(taskIds[0]).toBe(task2.id);
      expect(taskIds[1]).toBe(task3.id);
      expect(taskIds[2]).toBe(task1.id);
    });
  });
});
