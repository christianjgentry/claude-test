import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Clock } from "lucide-react";
import type { Task } from "../../types";
import { useUIStore } from "../../stores/uiStore";
import { Badge } from "../ui/Badge";
import { formatDueDate, isDueDateOverdue } from "../../utils/date";

interface TaskCardProps {
  task: Task;
}

export const TaskCard = memo(function TaskCard({ task }: TaskCardProps) {
  const openTaskDetail = useUIStore((s) => s.openTaskDetail);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const overdue = task.dueDate ? isDueDateOverdue(task.dueDate) : false;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => openTaskDetail(task.id)}
      className="cursor-grab rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
    >
      {task.labels.length > 0 && (
        <div className="mb-1.5 flex flex-wrap gap-1">
          {task.labels.map((label) => (
            <Badge key={label.id} label={label.name} color={label.color} />
          ))}
        </div>
      )}
      <p className="break-words text-sm text-gray-800 dark:text-gray-100">{task.title}</p>
      {task.dueDate && (
        <div
          className={`mt-1.5 flex items-center gap-1 text-xs ${
            overdue ? "text-red-600" : "text-gray-500"
          }`}
        >
          <Clock size={12} />
          <span>{formatDueDate(task.dueDate)}</span>
        </div>
      )}
    </div>
  );
});
