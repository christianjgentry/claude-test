import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "../types";
import { hashPassword } from "../utils/auth";
import { generateId } from "../utils/id";
import { useBoardStore } from "./boardStore";
import { useUIStore } from "./uiStore";

interface AuthState {
  users: Record<string, User>;
  currentUserId: string | null;
  currentUser: User | null;
  isDevMode: boolean;
  signup: (
    email: string,
    displayName: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  enterDevMode: () => void;
  exitDevMode: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: {},
      currentUserId: null,
      isDevMode: false,
      get currentUser() {
        const state = get();
        if (!state.currentUserId) return null;
        return state.users[state.currentUserId] ?? null;
      },

      signup: async (email, displayName, password) => {
        const state = get();
        const existing = Object.values(state.users).find(
          (u) => u.email === email
        );
        if (existing) {
          return { success: false, error: "Email already registered" };
        }

        const passwordHash = await hashPassword(password);
        const id = generateId();
        const user: User = {
          id,
          email,
          displayName,
          passwordHash,
          createdAt: new Date().toISOString(),
        };

        set((s) => ({
          users: { ...s.users, [id]: user },
          currentUserId: id,
        }));
        return { success: true };
      },

      login: async (email, password) => {
        const state = get();
        const user = Object.values(state.users).find(
          (u) => u.email === email
        );
        if (!user) {
          return { success: false, error: "No account found with that email" };
        }

        const passwordHash = await hashPassword(password);
        if (user.passwordHash !== passwordHash) {
          return { success: false, error: "Incorrect password" };
        }

        set({ currentUserId: user.id });
        return { success: true };
      },

      logout: () => {
        set({ currentUserId: null, isDevMode: false });
      },

      enterDevMode: () => {
        set({ isDevMode: true });
      },

      exitDevMode: () => {
        const state = get();
        const devUserId = state.currentUserId;

        if (devUserId) {
          // Delete all boards/columns/tasks owned by the dev user
          useBoardStore.getState().deleteAllUserData(devUserId);

          // Remove the dev user record
          const users = { ...state.users };
          delete users[devUserId];
          set({ users });
        }

        set({
          currentUserId: null,
          isDevMode: false,
        });

        // Reset UI state
        useUIStore.setState({
          activeBoardId: null,
          taskDetailId: null,
        });
      },
    }),
    {
      name: "kanban-auth",
      partialize: (state) => ({
        users: state.users,
        currentUserId: state.currentUserId,
        isDevMode: state.isDevMode,
      }),
    }
  )
);
