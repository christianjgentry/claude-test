import { useState } from "react";
import toast from "react-hot-toast";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useBoardStore } from "../../stores/boardStore";
import { ConfirmDialog } from "../ui/ConfirmDialog";

interface ColumnHeaderProps {
  columnId: string;
  title: string;
  taskCount: number;
}

export function ColumnHeader({ columnId, title, taskCount }: ColumnHeaderProps) {
  const updateColumn = useBoardStore((s) => s.updateColumn);
  const deleteColumn = useBoardStore((s) => s.deleteColumn);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleRename = () => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== title) {
      updateColumn(columnId, trimmed);
    } else {
      setEditTitle(title);
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteColumn(columnId);
    toast.success(`Column "${title}" deleted`);
  };

  return (
    <>
      <div className="mb-3 flex items-center justify-between px-1">
        {isEditing ? (
          <input
            autoFocus
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") {
                setEditTitle(title);
                setIsEditing(false);
              }
            }}
            className="flex-1 rounded border border-gray-300 px-2 py-0.5 text-sm font-semibold text-gray-700 focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        ) : (
          <h3
            className="flex cursor-pointer items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-300"
            onDoubleClick={() => {
              setEditTitle(title);
              setIsEditing(true);
            }}
          >
            <span className="truncate">{title}</span>
            <span className="shrink-0 rounded-full bg-gray-200 px-2 py-0.5 text-xs font-normal text-gray-500 dark:bg-gray-700 dark:text-gray-400">
              {taskCount}
            </span>
          </h3>
        )}

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-600 dark:hover:text-gray-300"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 z-20 mt-1 w-36 rounded-lg border bg-white py-1 shadow-lg dark:border-gray-600 dark:bg-gray-800">
                <button
                  onClick={() => {
                    setEditTitle(title);
                    setIsEditing(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Rename
                </button>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete column"
        message={`Are you sure you want to delete "${title}"${taskCount > 0 ? ` and its ${taskCount} task${taskCount === 1 ? "" : "s"}` : ""}? This action cannot be undone.`}
      />
    </>
  );
}
