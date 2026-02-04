import { useState } from "react";
import toast from "react-hot-toast";
import { Trash2, X } from "lucide-react";
import { useBoardStore } from "../../stores/boardStore";
import { useUIStore } from "../../stores/uiStore";
import { useBoard } from "../../hooks/useBoard";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface BoardSettingsProps {
  onClose: () => void;
}

export function BoardSettings({ onClose }: BoardSettingsProps) {
  const { activeBoard } = useBoard();
  const updateBoard = useBoardStore((s) => s.updateBoard);
  const deleteBoard = useBoardStore((s) => s.deleteBoard);
  const setActiveBoard = useUIStore((s) => s.setActiveBoard);

  const [title, setTitle] = useState(activeBoard?.title ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!activeBoard) return null;

  const handleSave = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== activeBoard.title) {
      updateBoard(activeBoard.id, trimmed);
    }
    onClose();
  };

  const handleDelete = () => {
    const boardTitle = activeBoard.title;
    deleteBoard(activeBoard.id);
    setActiveBoard(null);
    onClose();
    toast.success(`Board "${boardTitle}" deleted`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Board Settings</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-6">
          <Input
            label="Board Name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
            }}
          />
        </div>

        <div className="flex items-center justify-between">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-600">Are you sure?</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
              >
                Delete
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete Board
            </button>
          )}

          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
