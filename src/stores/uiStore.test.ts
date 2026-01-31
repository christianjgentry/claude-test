import { describe, it, expect, beforeEach } from "vitest";
import { useUIStore } from "./uiStore";
import { resetAllStores } from "../test/helpers";

beforeEach(() => {
  resetAllStores();
});

describe("uiStore", () => {
  it("has correct initial state", () => {
    const state = useUIStore.getState();
    expect(state.activeBoardId).toBeNull();
    expect(state.sidebarOpen).toBe(true);
    expect(state.taskDetailId).toBeNull();
  });

  describe("setActiveBoard", () => {
    it("updates activeBoardId", () => {
      useUIStore.getState().setActiveBoard("board-1");
      expect(useUIStore.getState().activeBoardId).toBe("board-1");
    });

    it("clears activeBoardId with null", () => {
      useUIStore.getState().setActiveBoard("board-1");
      useUIStore.getState().setActiveBoard(null);
      expect(useUIStore.getState().activeBoardId).toBeNull();
    });
  });

  describe("sidebar", () => {
    it("toggleSidebar flips sidebarOpen", () => {
      expect(useUIStore.getState().sidebarOpen).toBe(true);
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarOpen).toBe(false);
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarOpen).toBe(true);
    });

    it("setSidebarOpen(true) opens sidebar", () => {
      useUIStore.getState().setSidebarOpen(false);
      useUIStore.getState().setSidebarOpen(true);
      expect(useUIStore.getState().sidebarOpen).toBe(true);
    });

    it("setSidebarOpen(false) closes sidebar", () => {
      useUIStore.getState().setSidebarOpen(false);
      expect(useUIStore.getState().sidebarOpen).toBe(false);
    });
  });

  describe("task detail", () => {
    it("openTaskDetail sets selectedTaskId", () => {
      useUIStore.getState().openTaskDetail("task-1");
      expect(useUIStore.getState().taskDetailId).toBe("task-1");
    });

    it("closeTaskDetail clears selectedTaskId", () => {
      useUIStore.getState().openTaskDetail("task-1");
      useUIStore.getState().closeTaskDetail();
      expect(useUIStore.getState().taskDetailId).toBeNull();
    });
  });
});
