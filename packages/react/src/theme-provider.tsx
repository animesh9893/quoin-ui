"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type ColorMode = "light" | "dark" | "system";
export type Density = "compact" | "default" | "comfortable";

interface ThemeSettings {
  theme: string;
  mode: ColorMode;
  density: Density;
}

interface ThemeContextValue extends ThemeSettings {
  resolvedMode: "light" | "dark";
  setTheme: (theme: string) => void;
  setMode: (mode: ColorMode) => void;
  setDensity: (density: Density) => void;
}

const STORAGE_KEY = "quoin-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStored(): Partial<ThemeSettings> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<ThemeSettings>;
  } catch {
    return {}; // Storage blocked or corrupted: fall back to defaults.
  }
}

/**
 * Inline this in `<head>` for server-rendered apps, so the right theme is applied before first paint:
 * `<script dangerouslySetInnerHTML={{ __html: themeScript }} />`
 */
export const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}"),d=document.documentElement,m=s.mode||d.dataset.mode||"system";if(s.theme)d.dataset.theme=s.theme;if(s.density)d.dataset.density=s.density;d.classList.toggle("dark",m==="dark"||(m==="system"&&matchMedia("${DARK_QUERY}").matches))}catch(e){}})()`;

export interface ThemeProviderProps {
  /** Name of the theme for this site. */
  theme?: string;
  mode?: ColorMode;
  density?: Density;
  /** Remember the visitor's choices. Turn off when the site fixes its own theme. */
  persist?: boolean;
  children: ReactNode;
}

/** Applies theme, dark mode and density to `<html>`, so popups rendered in portals match too. */
export function ThemeProvider({
  theme = "quarry",
  mode = "system",
  density = "default",
  persist = true,
  children,
}: ThemeProviderProps) {
  const [settings, setSettings] = useState<ThemeSettings>({ theme, mode, density });
  const [systemDark, setSystemDark] = useState(false);
  const [ready, setReady] = useState(false);
  const painted = useRef(false);

  // Read the browser after mount, so server and client render the same HTML first.
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const update = () => setSystemDark(query.matches);
    update();
    if (persist) setSettings((current) => ({ ...current, ...readStored() }));
    setReady(true);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [persist]);

  const resolvedMode = settings.mode === "system" ? (systemDark ? "dark" : "light") : settings.mode;

  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const isDark = resolvedMode === "dark";
    const apply = () => {
      root.dataset.theme = settings.theme;
      root.dataset.density = settings.density;
      root.classList.toggle("dark", isDark);
    };
    const recolours = root.dataset.theme !== settings.theme || root.classList.contains("dark") !== isDark;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (painted.current && recolours && !calm && document.startViewTransition) {
      // A quick second change skips the first fade, which rejects `ready`. That is expected.
      document.startViewTransition(apply).ready.catch(() => {});
    } else {
      apply();
    }
    painted.current = true;
  }, [ready, settings, resolvedMode]);

  const value = useMemo<ThemeContextValue>(() => {
    const change = (patch: Partial<ThemeSettings>) => {
      setSettings((current) => ({ ...current, ...patch }));
      if (!persist) return;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStored(), ...patch }));
      } catch {
        // Storage blocked: the choice still applies to this visit.
      }
    };
    return {
      ...settings,
      resolvedMode,
      setTheme: (next) => change({ theme: next }),
      setMode: (next) => change({ mode: next }),
      setDensity: (next) => change({ density: next }),
    };
  }, [settings, resolvedMode, persist]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside <ThemeProvider>");
  return value;
}
