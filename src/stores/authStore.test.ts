import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "./authStore";
import { resetAllStores } from "../test/helpers";

beforeEach(() => {
  resetAllStores();
});

/** Helper to get the current user from the store (since the getter uses get()) */
function getCurrentUser() {
  const state = useAuthStore.getState();
  if (!state.currentUserId) return null;
  return state.users[state.currentUserId] ?? null;
}

describe("authStore", () => {
  it("starts with null currentUser", () => {
    const state = useAuthStore.getState();
    expect(state.currentUserId).toBeNull();
    expect(getCurrentUser()).toBeNull();
  });

  describe("signup", () => {
    it("creates a new user", async () => {
      const result = await useAuthStore
        .getState()
        .signup("test@example.com", "Test User", "password123");
      expect(result.success).toBe(true);
      const state = useAuthStore.getState();
      const users = Object.values(state.users);
      expect(users).toHaveLength(1);
      expect(users[0].email).toBe("test@example.com");
      expect(users[0].displayName).toBe("Test User");
    });

    it("sets currentUser after signup", async () => {
      await useAuthStore
        .getState()
        .signup("test@example.com", "Test User", "password123");
      const state = useAuthStore.getState();
      expect(state.currentUserId).not.toBeNull();
      const user = getCurrentUser();
      expect(user).not.toBeNull();
      expect(user?.email).toBe("test@example.com");
    });

    it("rejects duplicate email", async () => {
      await useAuthStore
        .getState()
        .signup("test@example.com", "User 1", "password123");
      const result = await useAuthStore
        .getState()
        .signup("test@example.com", "User 2", "password456");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Email already registered");
    });
  });

  describe("login", () => {
    it("logs in with valid credentials", async () => {
      await useAuthStore
        .getState()
        .signup("test@example.com", "Test User", "password123");
      useAuthStore.setState({ currentUserId: null });

      const result = await useAuthStore
        .getState()
        .login("test@example.com", "password123");
      expect(result.success).toBe(true);
      expect(getCurrentUser()?.email).toBe("test@example.com");
    });

    it("rejects wrong password", async () => {
      await useAuthStore
        .getState()
        .signup("test@example.com", "Test User", "password123");
      useAuthStore.setState({ currentUserId: null });

      const result = await useAuthStore
        .getState()
        .login("test@example.com", "wrongpassword");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Incorrect password");
      expect(useAuthStore.getState().currentUserId).toBeNull();
    });

    it("rejects unknown email", async () => {
      const result = await useAuthStore
        .getState()
        .login("nobody@example.com", "password123");
      expect(result.success).toBe(false);
      expect(result.error).toBe("No account found with that email");
    });
  });

  describe("logout", () => {
    it("clears currentUser", async () => {
      await useAuthStore
        .getState()
        .signup("test@example.com", "Test User", "password123");
      expect(useAuthStore.getState().currentUserId).not.toBeNull();

      useAuthStore.getState().logout();
      expect(useAuthStore.getState().currentUserId).toBeNull();
    });
  });

  describe("dev mode", () => {
    it("starts with isDevMode false", () => {
      expect(useAuthStore.getState().isDevMode).toBe(false);
    });

    it("enterDevMode sets isDevMode to true", () => {
      useAuthStore.getState().enterDevMode();
      expect(useAuthStore.getState().isDevMode).toBe(true);
    });

    it("exitDevMode resets isDevMode to false", () => {
      useAuthStore.setState({ isDevMode: true, currentUserId: "dev-user" });
      useAuthStore.getState().exitDevMode();
      expect(useAuthStore.getState().isDevMode).toBe(false);
      expect(useAuthStore.getState().currentUserId).toBeNull();
    });

    it("logout clears isDevMode", () => {
      useAuthStore.setState({ isDevMode: true });
      useAuthStore.getState().logout();
      expect(useAuthStore.getState().isDevMode).toBe(false);
    });
  });

  describe("currentUser computed", () => {
    it("returns correct user object", async () => {
      await useAuthStore
        .getState()
        .signup("test@example.com", "Test User", "password123");
      const user = getCurrentUser();
      expect(user).not.toBeNull();
      expect(user?.email).toBe("test@example.com");
      expect(user?.displayName).toBe("Test User");
      expect(user?.passwordHash).toBeDefined();
      expect(user?.id).toBeDefined();
    });
  });
});
