import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./stores/authStore";
import { useThemeStore } from "./stores/themeStore";
import { AuthPage } from "./components/auth/AuthPage";
import { MainLayout } from "./components/layout/MainLayout";
import { BoardView } from "./components/board/BoardView";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

function AuthenticatedApp() {
  useKeyboardShortcuts();

  return (
    <MainLayout>
      <BoardView />
    </MainLayout>
  );
}

export default function App() {
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const isDevMode = useAuthStore((s) => s.isDevMode);
  const darkMode = useThemeStore((s) => s.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: { fontSize: "14px" },
        }}
      />
      {currentUserId || isDevMode ? <AuthenticatedApp /> : <AuthPage />}
    </>
  );
}
