import { Menu, Settings } from "lucide-react";
import { useUIStore } from "../../stores/uiStore";
import { useBoard } from "../../hooks/useBoard";

interface AppHeaderProps {
  onOpenSettings?: () => void;
}

export function AppHeader({ onOpenSettings }: AppHeaderProps) {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const { activeBoard } = useBoard();

  return (
    <header className="flex items-center justify-between border-b bg-white px-4 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-lg font-semibold text-gray-800">
          {activeBoard?.title ?? "Select a Board"}
        </h1>
      </div>

      {activeBoard && onOpenSettings && (
        <button
          onClick={onOpenSettings}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          aria-label="Board settings"
        >
          <Settings className="h-5 w-5" />
        </button>
      )}
    </header>
  );
}
