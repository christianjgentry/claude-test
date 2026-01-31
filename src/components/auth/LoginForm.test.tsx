import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "./LoginForm";
import { useAuthStore } from "../../stores/authStore";
import { resetAllStores } from "../../test/helpers";

// Mock react-hot-toast
vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn(), success: vi.fn() },
}));

beforeEach(() => {
  resetAllStores();
});

describe("LoginForm", () => {
  const mockSwitchToSignup = vi.fn();

  it("renders email input", () => {
    render(<LoginForm onSwitchToSignup={mockSwitchToSignup} />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument();
  });

  it("renders password input with correct type", () => {
    render(<LoginForm onSwitchToSignup={mockSwitchToSignup} />);
    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toBeInTheDocument();
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("shows validation error for empty fields", async () => {
    render(<LoginForm onSwitchToSignup={mockSwitchToSignup} />);

    // Use fireEvent.submit to bypass HTML5 required validation
    const form = screen.getByRole("button", { name: "Log in" }).closest("form")!;
    fireEvent.submit(form);

    expect(
      await screen.findByText("Email and password are required")
    ).toBeInTheDocument();
  });

  it("shows error for empty password", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSwitchToSignup={mockSwitchToSignup} />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");

    // Use fireEvent.submit to bypass HTML5 required validation on password
    const form = screen.getByRole("button", { name: "Log in" }).closest("form")!;
    fireEvent.submit(form);

    expect(
      await screen.findByText("Email and password are required")
    ).toBeInTheDocument();
  });

  it("logs in successfully with valid credentials", async () => {
    // Pre-create a user
    await useAuthStore
      .getState()
      .signup("test@example.com", "Test User", "password123");
    useAuthStore.setState({ currentUserId: null });

    const user = userEvent.setup();
    render(<LoginForm onSwitchToSignup={mockSwitchToSignup} />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    await vi.waitFor(() => {
      expect(useAuthStore.getState().currentUserId).not.toBeNull();
    });
  });

  it("calls onSwitchToSignup when 'Sign up' link is clicked", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSwitchToSignup={mockSwitchToSignup} />);

    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(mockSwitchToSignup).toHaveBeenCalledOnce();
  });
});
