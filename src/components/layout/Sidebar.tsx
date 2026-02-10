import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, LayoutDashboard, LogOut } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";
import { useBoardStore } from "../../stores/boardStore";
import { useUIStore } from "../../stores/uiStore";
import { useBoard } from "../../hooks/useBoard";
import { Button } from "../ui/Button";

export function Sidebar() {
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const currentUser = useAuthStore((s) => {
    if (!s.currentUserId) return null;
    return s.users[s.currentUserId] ?? null;
  });
  const logout = useAuthStore((s) => s.logout);
  const isDevMode = useAuthStore((s) => s.isDevMode);
  const exitDevMode = useAuthStore((s) => s.exitDevMode);
  const createBoard = useBoardStore((s) => s.createBoard);
  const activeBoardId = useUIStore((s) => s.activeBoardId);
  const setActiveBoard = useUIStore((s) => s.setActiveBoard);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);

  const { userBoards } = useBoard();

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const handleSelectBoard = (boardId: string) => {
    setActiveBoard(boardId);
    closeSidebarOnMobile();
  };

  const handleCreateBoard = () => {
    const title = newBoardTitle.trim();
    if (!title || !currentUser) return;
    const boardId = createBoard(currentUser.id, title);
    setActiveBoard(boardId);
    setNewBoardTitle("");
    setIsCreating(false);
    toast.success(`Board "${title}" created`);
    closeSidebarOnMobile();
  };

  if (!sidebarOpen) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/40 md:hidden"
        onClick={() => setSidebarOpen(false)}
      />
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-gray-900 text-white md:static md:z-auto">
      <div className="flex items-center gap-2 border-b border-gray-700 px-4 py-4">
        <LayoutDashboard className="h-5 w-5 text-indigo-400" />
        <span className="text-lg font-bold">Kanban</span>
      </div>

      <div className="px-3 pt-4 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Your Boards ({userBoards.length})
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2">
        {userBoards.length === 0 && !isCreating && (
          <p className="px-3 py-4 text-center text-xs text-gray-500">
            No boards yet. Create one to get started!
          </p>
        )}
        {userBoards.map((board) => (
          <button
            key={board.id}
            onClick={() => handleSelectBoard(board.id)}
            className={`mb-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
              activeBoardId === board.id
                ? "bg-indigo-600 text-white"
                : "text-gray-300 hover:bg-gray-800"
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span className="truncate">{board.title}</span>
          </button>
        ))}

        {isCreating ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCreateBoard();
            }}
            className="mt-1 px-1"
          >
            <input
              autoFocus
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              onBlur={() => {
                if (!newBoardTitle.trim()) setIsCreating(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setIsCreating(false);
                  setNewBoardTitle("");
                }
              }}
              placeholder="Board name…"
              className="w-full rounded border border-gray-600 bg-gray-800 px-2 py-1.5 text-sm text-white placeholder:text-gray-500 focus:border-indigo-500 focus:outline-none"
            />
          </form>
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-indigo-400 hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            Create New Board
          </button>
        )}
      </nav>

      <div className="border-t border-gray-700 p-3">
        <div className="mb-2 truncate px-1 text-sm text-gray-400">
          {currentUser?.displayName}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={isDevMode ? exitDevMode : logout}
          className="w-full justify-start gap-2 text-gray-400 hover:bg-gray-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          {isDevMode ? "Exit Dev Mode" : "Log out"}
        </Button>
      </div>
    </aside>
    </>
  );
}
