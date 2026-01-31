import type { Task } from "../../types";

interface TaskDragOverlayProps {
  task: Task;
}

export function TaskDragOverlay({ task }: TaskDragOverlayProps) {
  return (
    <div className="w-72 rotate-2 scale-105 cursor-grabbing rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-sm text-gray-800">{task.title}</p>
    </div>
  );
}
