import { useState } from "react";
import { useAuthStore } from "../../stores/authStore";
import { Button } from "../ui/Button";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";

export function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const enterDevMode = useAuthStore((s) => s.enterDevMode);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-lg dark:bg-gray-800">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-indigo-600">Kanban</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Organize your tasks visually
          </p>
        </div>

        {mode === "login" ? (
          <LoginForm onSwitchToSignup={() => setMode("signup")} />
        ) : (
          <SignupForm onSwitchToLogin={() => setMode("login")} />
        )}

        <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
          <p className="mb-3 text-center text-sm text-gray-500 dark:text-gray-400">
            Just want to look around?
          </p>
          <Button
            variant="ghost"
            className="w-full"
            onClick={enterDevMode}
          >
            Try Dev Mode
          </Button>
        </div>
      </div>
    </div>
  );
}
