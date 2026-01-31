import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./stores/authStore";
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

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: { fontSize: "14px" },
        }}
      />
      {currentUserId ? <AuthenticatedApp /> : <AuthPage />}
    </>
  );
}
