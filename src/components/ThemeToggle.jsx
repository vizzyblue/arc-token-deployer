import { useEffect, useState } from "react";
import { Icon } from "./Icon.jsx";

// Reads initial state from the class set by the no-flicker script in index.html.
function currentTheme() {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("dark", theme !== "light");
    try {
      localStorage.setItem("arc-theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  return (
    <button
      onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      className="grid h-9 w-9 place-items-center rounded-lg border border-app bg-card2 text-app hover:text-accent hover:border-accent/50 transition-colors"
      aria-label="Toggle theme"
      title={theme === "light" ? "Switch to dark" : "Switch to light"}
    >
      <Icon name={theme === "light" ? "moon" : "sun"} className="w-[18px] h-[18px]" />
    </button>
  );
}
