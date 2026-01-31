import { useMemo } from "react";
import { useAuthStore } from "../stores/authStore";
import { useBoardStore } from "../stores/boardStore";
import { useUIStore } from "../stores/uiStore";
import type { Board, Column, Task } from "../types";

export function useBoard() {
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const boards = useBoardStore((s) => s.boards);
  const columns = useBoardStore((s) => s.columns);
  const tasks = useBoardStore((s) => s.tasks);
  const activeBoardId = useUIStore((s) => s.activeBoardId);

  const userBoards = useMemo<Board[]>(() => {
    if (!currentUserId) return [];
    return Object.values(boards).filter((b) => b.userId === currentUserId);
  }, [boards, currentUserId]);

  const activeBoard = useMemo<Board | null>(() => {
    if (!activeBoardId) return null;
    const board = boards[activeBoardId];
    if (!board || board.userId !== currentUserId) return null;
    return board;
  }, [boards, activeBoardId, currentUserId]);

  const activeColumns = useMemo<Column[]>(() => {
    if (!activeBoard) return [];
    return activeBoard.columnOrder
      .map((colId) => columns[colId])
      .filter(Boolean) as Column[];
  }, [activeBoard, columns]);

  const getTasksForColumn = useMemo(() => {
    return (columnId: string): Task[] => {
      const col = columns[columnId];
      if (!col) return [];
      return col.taskIds
        .map((taskId) => tasks[taskId])
        .filter(Boolean) as Task[];
    };
  }, [columns, tasks]);

  return {
    userBoards,
    activeBoard,
    activeColumns,
    getTasksForColumn,
  };
}
