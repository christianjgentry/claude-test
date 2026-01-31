import { create } from "zustand";

interface UIState {
  activeBoardId: string | null;
  sidebarOpen: boolean;
  taskDetailId: string | null;
  setActiveBoard: (boardId: string | null) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openTaskDetail: (taskId: string) => void;
  closeTaskDetail: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  activeBoardId: null,
  sidebarOpen: true,
  taskDetailId: null,
  setActiveBoard: (boardId) => set({ activeBoardId: boardId }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  openTaskDetail: (taskId) => set({ taskDetailId: taskId }),
  closeTaskDetail: () => set({ taskDetailId: null }),
}));
