import React from "react";
import { FaMoon, FaSun } from "react-icons/fa";
import { useTheme } from "../../theme/ThemeContext";

const ThemeFloatingToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="fixed bottom-5 right-5 z-[9998] flex items-center gap-3 rounded-full border border-white/20 bg-slate-950/80 px-4 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur-lg transition hover:scale-[1.02] dark:shadow-black/40"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
        {isDark ? <FaSun /> : <FaMoon />}
      </span>
      <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
    </button>
  );
};

export default ThemeFloatingToggle;
