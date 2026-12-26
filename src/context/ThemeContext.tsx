"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark";
export type PaletteMode = "blue" | "pink" | "violet" | "orange";

export const PALETTE_OPTIONS: Array<{
  id: PaletteMode;
  label: string;
  lightSwatch: string;
  darkSwatch: string;
}> = [
  { id: "blue", label: "Azul", lightSwatch: "#60a5fa", darkSwatch: "#2563eb" },
  { id: "pink", label: "Rosa", lightSwatch: "#f472b6", darkSwatch: "#db2777" },
  { id: "violet", label: "Violeta", lightSwatch: "#a78bfa", darkSwatch: "#7c3aed" },
  { id: "orange", label: "Naranja", lightSwatch: "#fb923c", darkSwatch: "#ea580c" },
];

const VALID_PALETTES: readonly PaletteMode[] = ["blue", "pink", "violet", "orange"];

function isPaletteMode(value: string | null): value is PaletteMode {
  return value !== null && VALID_PALETTES.includes(value as PaletteMode);
}

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  glass: boolean;
  toggleGlass: () => void;
  palette: PaletteMode;
  setPalette: (next: PaletteMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const THEME_STORAGE_KEY = "wishly_theme";
const GLASS_STORAGE_KEY = "wishly_glass";
const PALETTE_STORAGE_KEY = "wishly_palette";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [glass, setGlass] = useState<boolean>(true);
  const [palette, setPaletteState] = useState<PaletteMode>("blue");

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    const initial: ThemeMode =
      saved === "dark" || saved === "light"
        ? saved
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");

    const savedGlass = window.localStorage.getItem(GLASS_STORAGE_KEY);
    const initialGlass = savedGlass !== "false";
    setGlass(initialGlass);
    document.documentElement.classList.toggle("glass", initialGlass);

    const savedPalette = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    const initialPalette: PaletteMode = isPaletteMode(savedPalette) ? savedPalette : "blue";
    setPaletteState(initialPalette);
    document.documentElement.dataset.palette = initialPalette;
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const toggleGlass = useCallback(() => {
    setGlass((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("glass", next);
      window.localStorage.setItem(GLASS_STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  const setPalette = useCallback((next: PaletteMode) => {
    setPaletteState(next);
    document.documentElement.dataset.palette = next;
    window.localStorage.setItem(PALETTE_STORAGE_KEY, next);
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, glass, toggleGlass, palette, setPalette }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme debe utilizarse dentro de ThemeProvider");
  }
  return ctx;
}
