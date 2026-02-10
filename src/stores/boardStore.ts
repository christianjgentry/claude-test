import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Board, Column, Task } from "../types";
import { generateId } from "../utils/id";

interface BoardState {
  boards: Record<string, Board>;
  columns: Record<string, Column>;
  tasks: Record<string, Task>;

  // Board CRUD
  createBoard: (userId: string, title: string) => string;
  updateBoard: (boardId: string, title: string) => void;
  deleteBoard: (boardId: string) => void;

  // Column CRUD
  addColumn: (boardId: string, title: string) => string;
  updateColumn: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;

  // Task CRUD
  addTask: (columnId: string, boardId: string, title: string) => string;
  updateTask: (taskId: string, updates: Partial<Pick<Task, "title" | "description" | "labels" | "dueDate">>) => void;
  deleteTask: (taskId: string) => void;

  // Drag & Drop
  moveTask: (taskId: string, sourceColumnId: string, destColumnId: string, newIndex: number) => void;
  reorderTask: (columnId: string, oldIndex: number, newIndex: number) => void;

  // Cleanup
  deleteAllUserData: (userId: string) => void;
}

const DEFAULT_COLUMNS = ["To Do", "In Progress", "Done"];

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      boards: {},
      columns: {},
      tasks: {},

      createBoard: (userId, title) => {
        const boardId = generateId();
        const now = new Date().toISOString();
        const columnIds: string[] = [];

        const newColumns: Record<string, Column> = {};
        for (const colTitle of DEFAULT_COLUMNS) {
          const colId = generateId();
          columnIds.push(colId);
          newColumns[colId] = {
            id: colId,
            boardId,
            title: colTitle,
            taskIds: [],
          };
        }

        const board: Board = {
          id: boardId,
          userId,
          title,
          columnOrder: columnIds,
          createdAt: now,
          updatedAt: now,
        };

        set((s) => ({
          boards: { ...s.boards, [boardId]: board },
          columns: { ...s.columns, ...newColumns },
        }));

        return boardId;
      },

      updateBoard: (boardId, title) => {
        set((s) => {
          const board = s.boards[boardId];
          if (!board) return s;
          return {
            boards: {
              ...s.boards,
              [boardId]: { ...board, title, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      deleteBoard: (boardId) => {
        const state = get();
        const board = state.boards[boardId];
        if (!board) return;

        const taskIdsToRemove: string[] = [];
        const colIdsToRemove = board.columnOrder;

        for (const colId of colIdsToRemove) {
          const col = state.columns[colId];
          if (col) {
            taskIdsToRemove.push(...col.taskIds);
          }
        }

        set((s) => {
          const boards = { ...s.boards };
          delete boards[boardId];

          const columns = { ...s.columns };
          for (const colId of colIdsToRemove) {
            delete columns[colId];
          }

          const tasks = { ...s.tasks };
          for (const taskId of taskIdsToRemove) {
            delete tasks[taskId];
          }

          return { boards, columns, tasks };
        });
      },

      addColumn: (boardId, title) => {
        const colId = generateId();
        const column: Column = { id: colId, boardId, title, taskIds: [] };

        set((s) => {
          const board = s.boards[boardId];
          if (!board) return s;
          return {
            columns: { ...s.columns, [colId]: column },
            boards: {
              ...s.boards,
              [boardId]: {
                ...board,
                columnOrder: [...board.columnOrder, colId],
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });

        return colId;
      },

      updateColumn: (columnId, title) => {
        set((s) => {
          const col = s.columns[columnId];
          if (!col) return s;
          return {
            columns: { ...s.columns, [columnId]: { ...col, title } },
          };
        });
      },

      deleteColumn: (columnId) => {
        const state = get();
        const col = state.columns[columnId];
        if (!col) return;

        set((s) => {
          const columns = { ...s.columns };
          delete columns[columnId];

          const tasks = { ...s.tasks };
          for (const taskId of col.taskIds) {
            delete tasks[taskId];
          }

          const board = s.boards[col.boardId];
          if (!board) return { columns, tasks };

          return {
            columns,
            tasks,
            boards: {
              ...s.boards,
              [col.boardId]: {
                ...board,
                columnOrder: board.columnOrder.filter((id) => id !== columnId),
                updatedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      addTask: (columnId, boardId, title) => {
        const taskId = generateId();
        const now = new Date().toISOString();
        const task: Task = {
          id: taskId,
          columnId,
          boardId,
          title,
          description: "",
          labels: [],
          dueDate: null,
          createdAt: now,
          updatedAt: now,
        };

        set((s) => {
          const col = s.columns[columnId];
          if (!col) return s;
          return {
            tasks: { ...s.tasks, [taskId]: task },
            columns: {
              ...s.columns,
              [columnId]: { ...col, taskIds: [...col.taskIds, taskId] },
            },
          };
        });

        return taskId;
      },

      updateTask: (taskId, updates) => {
        set((s) => {
          const task = s.tasks[taskId];
          if (!task) return s;
          return {
            tasks: {
              ...s.tasks,
              [taskId]: { ...task, ...updates, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      deleteTask: (taskId) => {
        const state = get();
        const task = state.tasks[taskId];
        if (!task) return;

        set((s) => {
          const tasks = { ...s.tasks };
          delete tasks[taskId];

          const col = s.columns[task.columnId];
          if (!col) return { tasks };

          return {
            tasks,
            columns: {
              ...s.columns,
              [task.columnId]: {
                ...col,
                taskIds: col.taskIds.filter((id) => id !== taskId),
              },
            },
          };
        });
      },
      moveTask: (taskId, sourceColumnId, destColumnId, newIndex) => {
        set((s) => {
          const sourceCol = s.columns[sourceColumnId];
          const destCol = s.columns[destColumnId];
          const task = s.tasks[taskId];
          if (!sourceCol || !destCol || !task) return s;

          const sourceTaskIds = sourceCol.taskIds.filter((id) => id !== taskId);
          const destTaskIds = [...destCol.taskIds];
          destTaskIds.splice(newIndex, 0, taskId);

          return {
            columns: {
              ...s.columns,
              [sourceColumnId]: { ...sourceCol, taskIds: sourceTaskIds },
              [destColumnId]: { ...destCol, taskIds: destTaskIds },
            },
            tasks: {
              ...s.tasks,
              [taskId]: { ...task, columnId: destColumnId, updatedAt: new Date().toISOString() },
            },
          };
        });
      },

      reorderTask: (columnId, oldIndex, newIndex) => {
        set((s) => {
          const col = s.columns[columnId];
          if (!col) return s;

          const taskIds = [...col.taskIds];
          const [removed] = taskIds.splice(oldIndex, 1);
          taskIds.splice(newIndex, 0, removed);

          return {
            columns: {
              ...s.columns,
              [columnId]: { ...col, taskIds },
            },
          };
        });
      },

      deleteAllUserData: (userId) => {
        const state = get();
        const userBoardIds = Object.values(state.boards)
          .filter((b) => b.userId === userId)
          .map((b) => b.id);

        const colIdsToRemove: string[] = [];
        const taskIdsToRemove: string[] = [];

        for (const boardId of userBoardIds) {
          const board = state.boards[boardId];
          if (!board) continue;
          for (const colId of board.columnOrder) {
            colIdsToRemove.push(colId);
            const col = state.columns[colId];
            if (col) {
              taskIdsToRemove.push(...col.taskIds);
            }
          }
        }

        set((s) => {
          const boards = { ...s.boards };
          for (const id of userBoardIds) delete boards[id];

          const columns = { ...s.columns };
          for (const id of colIdsToRemove) delete columns[id];

          const tasks = { ...s.tasks };
          for (const id of taskIdsToRemove) delete tasks[id];

          return { boards, columns, tasks };
        });
      },
    }),
    {
      name: "kanban-boards",
    }
  )
);
