import { useState } from "react";
import { Plus } from "lucide-react";
import { useBoardStore } from "../../stores/boardStore";

interface TaskFormProps {
  columnId: string;
  boardId: string;
}

export function TaskForm({ columnId, boardId }: TaskFormProps) {
  const addTask = useBoardStore((s) => s.addTask);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (trimmed) {
      addTask(columnId, boardId, trimmed);
    }
    setTitle("");
    setIsAdding(false);
  };

  if (isAdding) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <textarea
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleSubmit}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
            if (e.key === "Escape") {
              setTitle("");
              setIsAdding(false);
            }
          }}
          placeholder="Task title…"
          rows={2}
          className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </form>
    );
  }

  return (
    <button
      onClick={() => setIsAdding(true)}
      className="flex w-full items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600"
    >
      <Plus className="h-4 w-4" />
      Add Task
    </button>
  );
}
