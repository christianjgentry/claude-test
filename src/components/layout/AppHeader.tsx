import { Menu, Moon, Sun, Settings } from "lucide-react";
import { useUIStore } from "../../stores/uiStore";
import { useThemeStore } from "../../stores/themeStore";
import { useBoard } from "../../hooks/useBoard";

interface AppHeaderProps {
  onOpenSettings?: () => void;
}

export function AppHeader({ onOpenSettings }: AppHeaderProps) {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const { activeBoard } = useBoard();
  const darkMode = useThemeStore((s) => s.darkMode);
  const toggleDarkMode = useThemeStore((s) => s.toggleDarkMode);

  return (
    <header className="flex items-center justify-between border-b bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-lg font-semibold text-gray-800 dark:text-gray-100">
          {activeBoard?.title ?? "Select a Board"}
        </h1>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={toggleDarkMode}
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {activeBoard && onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
            aria-label="Board settings"
          >
            <Settings className="h-5 w-5" />
          </button>
        )}
      </div>
    </header>
  );
}
