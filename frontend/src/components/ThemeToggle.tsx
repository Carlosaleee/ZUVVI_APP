"use client";

import { useEffect, useState } from "react";

const THEME_KEY = "zuvvi_theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_KEY);
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", prefersDark);
    setDark(prefersDark);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
      aria-pressed={dark}
      title={dark ? "Mudar para modo claro" : "Mudar para modo escuro"}
      className={`inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C5CEDF] bg-[#F4F6FA] px-3.5 text-xs font-semibold text-[#1B2A4A] transition hover:border-[#F5622D] dark:border-[#22406F] dark:bg-[#112B57] dark:text-[#E8ECF4] ${className}`}
    >
      <span aria-hidden="true" className="text-base leading-none text-[#F5622D]">
        {mounted && dark ? "☀" : "☾"}
      </span>
      <span className="hidden sm:inline">{mounted && dark ? "Claro" : "Escuro"}</span>
    </button>
  );
}
