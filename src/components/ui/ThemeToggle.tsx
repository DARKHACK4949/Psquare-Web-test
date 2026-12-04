"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "@phosphor-icons/react";
import styles from "./ThemeToggle.module.css";

export type Theme = "dark" | "light";
export const THEME_KEY = "psq-theme-preview";
/** Fired on window when the theme changes, so the nav re-reads its tone. */
export const THEME_EVENT = "psq-theme";

/**
 * Runs before first paint (inline in the page) so a returning visitor who
 * chose light never sees a dark flash.
 */
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}
export function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}

/** The current theme, kept in sync with the toggle. Dark on the server. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
}

/**
 * Light / dark switch for the nav. One round button: the icon shows the theme
 * you would switch to. The page cross-fades between themes (View Transitions,
 * opacity only); reduced motion switches instantly.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);

  // Leaving the preview: the rest of the site is dark only.
  useEffect(
    () => () => {
      delete document.documentElement.dataset.theme;
    },
    [],
  );

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !still) doc.startViewTransition(() => apply(next));
    else apply(next);
  };

  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-theme-now={theme}
      className={className ? `${styles.toggle} ${className}` : styles.toggle}
    >
      <Sun aria-hidden="true" weight="regular" className={styles.sun} />
      <Moon aria-hidden="true" weight="regular" className={styles.moon} />
    </button>
  );
}
