import { useLayoutEffect, useState } from "react";
import { ThemeContext } from "./ThemeContext.js";
import { getThemeVariables } from "./themeVariables.js";

const THEME_STORAGE_KEY = "quizforge.theme";

function readSavedTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "orange"
      ? "orange"
      : "school";
  } catch {
    return "school";
  }
}

function applyTheme(theme) {
  for (const [name, value] of Object.entries(getThemeVariables(theme))) {
    document.body.style.setProperty(name, value);
  }

  document.body.classList.toggle("orange-dark-theme", theme === "orange");
  document.documentElement.style.colorScheme =
    theme === "orange" ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readSavedTheme);

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const selectTheme = (nextTheme) => {
    setTheme(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The selected theme still applies for this session if storage is blocked.
    }
  };

  const toggleTheme = () => {
    selectTheme(theme === "school" ? "orange" : "school");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
