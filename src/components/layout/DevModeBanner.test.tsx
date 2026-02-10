import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DevModeBanner } from "./DevModeBanner";
import { useAuthStore } from "../../stores/authStore";
import { resetAllStores } from "../../test/helpers";

beforeEach(() => {
  resetAllStores();
});

describe("DevModeBanner", () => {
  it("renders nothing when isDevMode is false", () => {
    const { container } = render(<DevModeBanner />);
    expect(container.innerHTML).toBe("");
  });

  it("renders the banner when isDevMode is true", () => {
    useAuthStore.setState({ isDevMode: true });
    render(<DevModeBanner />);

    expect(
      screen.getByText("Dev Mode — Exploring with sample data")
    ).toBeInTheDocument();
  });

  it("renders a sign-up call-to-action link", () => {
    useAuthStore.setState({ isDevMode: true });
    render(<DevModeBanner />);

    expect(
      screen.getByText("Sign up for a real account")
    ).toBeInTheDocument();
  });

  it("renders an Exit Dev Mode button", () => {
    useAuthStore.setState({ isDevMode: true });
    render(<DevModeBanner />);

    expect(
      screen.getByRole("button", { name: "Exit Dev Mode" })
    ).toBeInTheDocument();
  });

  it("calls exitDevMode when Exit button is clicked", async () => {
    useAuthStore.setState({ isDevMode: true });
    const user = userEvent.setup();
    render(<DevModeBanner />);

    await user.click(screen.getByRole("button", { name: "Exit Dev Mode" }));

    expect(useAuthStore.getState().isDevMode).toBe(false);
  });

  it("calls exitDevMode when sign-up link is clicked", async () => {
    useAuthStore.setState({ isDevMode: true });
    const user = userEvent.setup();
    render(<DevModeBanner />);

    await user.click(screen.getByText("Sign up for a real account"));

    expect(useAuthStore.getState().isDevMode).toBe(false);
  });

  it("has role=banner for accessibility", () => {
    useAuthStore.setState({ isDevMode: true });
    render(<DevModeBanner />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
  });
});
