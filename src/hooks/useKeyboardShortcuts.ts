import { useEffect } from "react";
import { useUIStore } from "../stores/uiStore";

export function useKeyboardShortcuts() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const closeTaskDetail = useUIStore((s) => s.closeTaskDetail);
  const taskDetailId = useUIStore((s) => s.taskDetailId);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // Don't trigger shortcuts when user is typing in an input
      if (isInput) return;

      // Escape closes task detail modal
      if (e.key === "Escape" && taskDetailId) {
        closeTaskDetail();
        return;
      }

      // 'b' toggles sidebar
      if (e.key === "b") {
        toggleSidebar();
        return;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar, closeTaskDetail, taskDetailId]);
}
