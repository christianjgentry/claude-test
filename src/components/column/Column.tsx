import { memo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Column as ColumnType } from "../../types";
import { useBoard } from "../../hooks/useBoard";
import { ColumnHeader } from "./ColumnHeader";
import { TaskCard } from "../task/TaskCard";
import { TaskForm } from "../task/TaskForm";

interface ColumnProps {
  column: ColumnType;
}

export const Column = memo(function Column({ column }: ColumnProps) {
  const { getTasksForColumn } = useBoard();
  const tasks = getTasksForColumn(column.id);

  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex w-72 shrink-0 flex-col">
      <ColumnHeader
        columnId={column.id}
        title={column.title}
        taskCount={tasks.length}
      />

      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-2 overflow-y-auto rounded-lg p-2 transition-colors ${
          isOver ? "bg-blue-50 dark:bg-blue-900/30" : "bg-gray-100 dark:bg-gray-800"
        }`}
      >
        <SortableContext
          items={column.taskIds}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <p className="py-4 text-center text-xs text-gray-400 dark:text-gray-500">
            No tasks yet
          </p>
        )}

        <TaskForm columnId={column.id} boardId={column.boardId} />
      </div>
    </div>
  );
});
