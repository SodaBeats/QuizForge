import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../app/providers/useTheme.js";

export function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "school" ? "orange" : "school";
  const ThemeIcon = nextTheme === "orange" ? Moon : Sun;

  return (
    <button
      type="button"
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      aria-pressed={theme === "orange"}
      onClick={toggleTheme}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10 ${className}`}
    >
      <ThemeIcon size={16} aria-hidden="true" />
    </button>
  );
}
