import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthPage } from "./AuthPage";
import { useAuthStore } from "../../stores/authStore";
import { resetAllStores } from "../../test/helpers";

// Mock react-hot-toast
vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn(), success: vi.fn() },
}));

beforeEach(() => {
  resetAllStores();
});

describe("AuthPage", () => {
  it("renders the 'Try Dev Mode' button on the login view", () => {
    render(<AuthPage />);
    expect(
      screen.getByRole("button", { name: "Try Dev Mode" })
    ).toBeInTheDocument();
  });

  it("renders the 'Try Dev Mode' button on the signup view", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    // Switch to signup view
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(
      screen.getByRole("button", { name: "Try Dev Mode" })
    ).toBeInTheDocument();
  });

  it("calls enterDevMode when 'Try Dev Mode' is clicked", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    await user.click(screen.getByRole("button", { name: "Try Dev Mode" }));

    expect(useAuthStore.getState().isDevMode).toBe(true);
  });

  it("uses ghost variant styling for the button", () => {
    render(<AuthPage />);
    const button = screen.getByRole("button", { name: "Try Dev Mode" });
    // Ghost variant has text-gray-600 class from the Button component
    expect(button.className).toContain("text-gray-600");
  });
});
