import { useState } from "react";
import { Plus } from "lucide-react";
import { useBoardStore } from "../../stores/boardStore";

interface AddColumnButtonProps {
  boardId: string;
}

export function AddColumnButton({ boardId }: AddColumnButtonProps) {
  const addColumn = useBoardStore((s) => s.addColumn);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (trimmed) {
      addColumn(boardId, trimmed);
    }
    setTitle("");
    setIsAdding(false);
  };

  if (isAdding) {
    return (
      <div className="w-72 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setTitle("");
                setIsAdding(false);
              }
            }}
            placeholder="Column title…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
        </form>
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsAdding(true)}
      className="flex h-10 w-72 shrink-0 items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 text-sm text-gray-400 transition-colors hover:border-gray-400 hover:text-gray-500 dark:border-gray-600 dark:text-gray-500 dark:hover:border-gray-500 dark:hover:text-gray-400"
    >
      <Plus className="h-4 w-4" />
      Add Column
    </button>
  );
}
