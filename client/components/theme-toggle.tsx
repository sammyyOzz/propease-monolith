"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore, type MouseEvent } from "react";

type Theme = "light" | "dark";
const STORAGE_KEY = "theme";

/**
 * Runs in <head> before the page paints: the saved choice wins, otherwise the system setting.
 * Keeps the page from flashing the wrong theme on load.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${STORAGE_KEY}');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';var d=document.documentElement;d.classList.add(t);d.style.colorScheme=t}catch(e){}})()`;

const readTheme = (): Theme => (document.documentElement.classList.contains("light") ? "light" : "dark");

// Re-render every switch on the page when the <html> class changes
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
}

/** Sun/moon button that switches between light and dark, remembered in localStorage. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => null);

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    const root = document.documentElement;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return applyTheme(next);

    if (!document.startViewTransition) {
      root.classList.add("theme-fading");
      applyTheme(next);
      setTimeout(() => root.classList.remove("theme-fading"), 400);
      return;
    }

    // The new theme grows as a circle from the middle of this button
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    root.classList.add("theme-switching");
    document.startViewTransition(() => applyTheme(next)).finished.finally(() => root.classList.remove("theme-switching"));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
      title={theme === "light" ? "Dark theme" : "Light theme"}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white ${className}`}
    >
      {theme === "light" ? <Moon size={19} /> : theme === "dark" ? <Sun size={19} /> : null}
    </button>
  );
}
