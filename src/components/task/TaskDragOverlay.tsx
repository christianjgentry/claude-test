import type { Task } from "../../types";

interface TaskDragOverlayProps {
  task: Task;
}

export function TaskDragOverlay({ task }: TaskDragOverlayProps) {
  return (
    <div className="w-72 rotate-2 scale-105 cursor-grabbing rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      <p className="text-sm text-gray-800 dark:text-gray-100">{task.title}</p>
    </div>
  );
}
