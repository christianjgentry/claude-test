import { FlaskConical, X } from "lucide-react";
import { useAuthStore } from "../../stores/authStore";

export function DevModeBanner() {
  const isDevMode = useAuthStore((s) => s.isDevMode);
  const exitDevMode = useAuthStore((s) => s.exitDevMode);

  if (!isDevMode) return null;

  return (
    <div
      role="banner"
      className="flex items-center justify-between gap-3 bg-amber-500 px-4 py-2 text-sm text-white dark:bg-amber-600"
    >
      <div className="flex items-center gap-2">
        <FlaskConical className="h-4 w-4 shrink-0" />
        <span className="font-medium">
          Dev Mode — Exploring with sample data
        </span>
      </div>

      <div className="flex items-center gap-3">
        <a
          href="#signup"
          onClick={(e) => {
            e.preventDefault();
            exitDevMode();
          }}
          className="underline decoration-white/60 underline-offset-2 hover:decoration-white"
        >
          Sign up for a real account
        </a>
        <button
          onClick={exitDevMode}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-medium hover:bg-amber-600 dark:hover:bg-amber-700"
          aria-label="Exit Dev Mode"
        >
          <X className="h-3.5 w-3.5" />
          Exit
        </button>
      </div>
    </div>
  );
}
