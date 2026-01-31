import { describe, it, expect, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";
import { useUIStore } from "../stores/uiStore";
import { resetAllStores } from "../test/helpers";

beforeEach(() => {
  resetAllStores();
});

function fireKey(key: string, target?: HTMLElement) {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
  });
  if (target) {
    Object.defineProperty(event, "target", { value: target });
  }
  document.dispatchEvent(event);
}

describe("useKeyboardShortcuts", () => {
  it("'b' key toggles sidebar", () => {
    renderHook(() => useKeyboardShortcuts());
    expect(useUIStore.getState().sidebarOpen).toBe(true);

    fireKey("b");
    expect(useUIStore.getState().sidebarOpen).toBe(false);

    fireKey("b");
    expect(useUIStore.getState().sidebarOpen).toBe(true);
  });

  it("Escape closes modal when open", () => {
    useUIStore.getState().openTaskDetail("task-1");
    renderHook(() => useKeyboardShortcuts());

    fireKey("Escape");
    expect(useUIStore.getState().taskDetailId).toBeNull();
  });

  it("Escape does nothing when no modal is open", () => {
    renderHook(() => useKeyboardShortcuts());
    expect(useUIStore.getState().taskDetailId).toBeNull();

    fireKey("Escape");
    // Sidebar should remain unchanged
    expect(useUIStore.getState().sidebarOpen).toBe(true);
    expect(useUIStore.getState().taskDetailId).toBeNull();
  });

  it("suppressed when input element is focused", () => {
    renderHook(() => useKeyboardShortcuts());
    const input = document.createElement("input");
    document.body.appendChild(input);

    fireKey("b", input);
    expect(useUIStore.getState().sidebarOpen).toBe(true); // unchanged

    document.body.removeChild(input);
  });

  it("suppressed when textarea element is focused", () => {
    renderHook(() => useKeyboardShortcuts());
    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);

    fireKey("b", textarea);
    expect(useUIStore.getState().sidebarOpen).toBe(true); // unchanged

    document.body.removeChild(textarea);
  });

  it("suppressed on contentEditable elements", () => {
    renderHook(() => useKeyboardShortcuts());
    const div = document.createElement("div");
    div.contentEditable = "true";
    document.body.appendChild(div);

    // jsdom may not fully support isContentEditable, so ensure property is set
    if (!div.isContentEditable) {
      Object.defineProperty(div, "isContentEditable", { value: true });
    }

    fireKey("b", div);
    expect(useUIStore.getState().sidebarOpen).toBe(true); // unchanged

    document.body.removeChild(div);
  });
});
