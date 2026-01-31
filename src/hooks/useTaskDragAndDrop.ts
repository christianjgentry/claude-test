import { useState, useCallback } from "react";
import {
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  PointerSensor,
  KeyboardSensor,
  useSensors,
  useSensor,
  closestCorners,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useBoardStore } from "../stores/boardStore";
import type { Task } from "../types";

export function useTaskDragAndDrop() {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const { columns, tasks, moveTask, reorderTask } = useBoardStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findColumnByTaskId = useCallback(
    (taskId: string): string | null => {
      const task = tasks[taskId];
      if (task) return task.columnId;
      return null;
    },
    [tasks]
  );

  const onDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks[event.active.id as string];
      if (task) setActiveTask(task);
    },
    [tasks]
  );

  const onDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;
      if (activeId === overId) return;

      const activeColumnId = findColumnByTaskId(activeId);
      let overColumnId = findColumnByTaskId(overId);

      // If over target is a column (droppable) rather than a task
      if (!overColumnId && columns[overId]) {
        overColumnId = overId;
      }

      if (!activeColumnId || !overColumnId) return;
      if (activeColumnId === overColumnId) return;

      // Cross-column move: place task at the position of the over item
      const destCol = columns[overColumnId];
      if (!destCol) return;

      const overIndex = destCol.taskIds.indexOf(overId);
      const newIndex = overIndex >= 0 ? overIndex : destCol.taskIds.length;

      moveTask(activeId, activeColumnId, overColumnId, newIndex);
    },
    [findColumnByTaskId, columns, moveTask]
  );

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTask(null);

      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;
      if (activeId === overId) return;

      const activeColumnId = findColumnByTaskId(activeId);
      let overColumnId = findColumnByTaskId(overId);

      // If dropping onto a column itself
      if (!overColumnId && columns[overId]) {
        overColumnId = overId;
      }

      if (!activeColumnId || !overColumnId) return;

      // Same column reorder
      if (activeColumnId === overColumnId) {
        const col = columns[activeColumnId];
        if (!col) return;

        const oldIndex = col.taskIds.indexOf(activeId);
        const newIndex = col.taskIds.indexOf(overId);

        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          reorderTask(activeColumnId, oldIndex, newIndex);
        }
      }
    },
    [findColumnByTaskId, columns, reorderTask]
  );

  return {
    sensors,
    collisionDetection: closestCorners,
    activeTask,
    onDragStart,
    onDragOver,
    onDragEnd,
  };
}
