import { LayoutDashboard } from "lucide-react";

export function EmptyBoardState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      <LayoutDashboard className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
      <h2 className="mb-2 text-lg font-semibold text-gray-600 dark:text-gray-300">
        No Board Selected
      </h2>
      <p className="max-w-sm text-sm text-gray-400 dark:text-gray-500">
        Create a new board from the sidebar or select an existing one to get
        started.
      </p>
    </div>
  );
}
