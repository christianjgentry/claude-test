import { useState } from "react";
import toast from "react-hot-toast";
import { useAuthStore } from "../../stores/authStore";
import { useBoardStore } from "../../stores/boardStore";
import { useUIStore } from "../../stores/uiStore";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface SignupFormProps {
  onSwitchToLogin: () => void;
}

export function SignupForm({ onSwitchToLogin }: SignupFormProps) {
  const signup = useAuthStore((s) => s.signup);
  const createBoard = useBoardStore((s) => s.createBoard);
  const addTask = useBoardStore((s) => s.addTask);
  const setActiveBoard = useUIStore((s) => s.setActiveBoard);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!displayName.trim()) {
      setError("Display name is required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    const result = await signup(email, displayName, password);
    if (!result.success) {
      setError(result.error ?? "Signup failed");
      toast.error(result.error ?? "Signup failed");
    } else {
      // Create welcome board with sample tasks
      const userId = useAuthStore.getState().currentUserId!;
      const boardId = createBoard(userId, "My First Board");
      const columns = useBoardStore.getState().boards[boardId].columnOrder;
      // columns[0] = "To Do", columns[1] = "In Progress", columns[2] = "Done"
      addTask(columns[0], boardId, "Try dragging this task to another column");
      addTask(columns[0], boardId, "Click on a task to edit its details");
      addTask(columns[0], boardId, "Add labels and due dates to tasks");
      addTask(columns[1], boardId, "Explore the board settings");
      addTask(columns[2], boardId, "Create your account");
      setActiveBoard(boardId);
      toast.success("Welcome! We created a sample board for you.");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create account</h2>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <Input
        label="Display name"
        type="text"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Your name"
        required
      />

      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
      />

      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="At least 6 characters"
        required
        minLength={6}
      />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account..." : "Sign up"}
      </Button>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-indigo-600 hover:text-indigo-500 font-medium"
        >
          Log in
        </button>
      </p>
    </form>
  );
}
