import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignupForm } from "./SignupForm";
import { useAuthStore } from "../../stores/authStore";
import { useBoardStore } from "../../stores/boardStore";
import { resetAllStores } from "../../test/helpers";

// Mock react-hot-toast
vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn(), success: vi.fn() },
}));

beforeEach(() => {
  resetAllStores();
});

describe("SignupForm", () => {
  const mockSwitchToLogin = vi.fn();

  it("shows error for empty display name", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");

    // Submit bypassing HTML5 required validation
    const form = screen.getByRole("button", { name: "Sign up" }).closest("form")!;
    fireEvent.submit(form);

    expect(
      await screen.findByText("Display name is required")
    ).toBeInTheDocument();
  });

  it("shows error for invalid email", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Display name"), "Test User");
    await user.type(screen.getByLabelText("Email"), "invalidemail");
    await user.type(screen.getByLabelText("Password"), "password123");

    const form = screen.getByRole("button", { name: "Sign up" }).closest("form")!;
    fireEvent.submit(form);

    expect(
      await screen.findByText("Please enter a valid email address")
    ).toBeInTheDocument();
  });

  it("shows error for short password", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Display name"), "Test User");
    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "abc");

    const form = screen.getByRole("button", { name: "Sign up" }).closest("form")!;
    fireEvent.submit(form);

    expect(
      await screen.findByText("Password must be at least 6 characters")
    ).toBeInTheDocument();
  });

  it("creates user on valid signup", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Display name"), "Test User");
    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    await vi.waitFor(() => {
      expect(useAuthStore.getState().currentUserId).not.toBeNull();
    });
  });

  it("creates welcome board named 'My First Board'", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Display name"), "Test User");
    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    await vi.waitFor(() => {
      const boards = Object.values(useBoardStore.getState().boards);
      expect(boards).toHaveLength(1);
      expect(boards[0].title).toBe("My First Board");
    });
  });

  it("creates 5 sample tasks", async () => {
    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Display name"), "Test User");
    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    await vi.waitFor(() => {
      const tasks = Object.values(useBoardStore.getState().tasks);
      expect(tasks).toHaveLength(5);
    });
  });

  it("shows error for duplicate email", async () => {
    // Pre-create a user
    await useAuthStore
      .getState()
      .signup("existing@example.com", "Existing User", "password123");

    const user = userEvent.setup();
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    await user.type(screen.getByLabelText("Display name"), "New User");
    await user.type(screen.getByLabelText("Email"), "existing@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    await vi.waitFor(() => {
      expect(
        screen.getByText("Email already registered")
      ).toBeInTheDocument();
    });
  });
});
