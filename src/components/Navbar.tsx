"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  Gift,
  Heart,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PALETTE_OPTIONS, useTheme } from "@/context/ThemeContext";

export function Navbar() {
  const { user, isLoading, logout } = useAuth();
  const { theme, toggleTheme, glass, toggleGlass, palette, setPalette } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const paletteMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserMenuOpen(false);
    setPaletteMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!userMenuOpen && !paletteMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (
        paletteMenuRef.current &&
        !paletteMenuRef.current.contains(event.target as Node)
      ) {
        setPaletteMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setPaletteMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [userMenuOpen, paletteMenuOpen]);

  const activePalette =
    PALETTE_OPTIONS.find((opt) => opt.id === palette) ?? PALETTE_OPTIONS[0];

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    await logout();
    router.push("/");
  };

  const navLinks = [
    { href: "/", label: "Inicio" },
    { href: "/wishlist", label: "Mi Wishlist" },
  ];

  return (
    <header className="app-header sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <Gift className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">PickWish</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sand text-ink"
                    : "text-ink-muted hover:bg-sand/60 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop auth actions */}
        <div className="hidden items-center gap-2 md:flex">
          <div className="relative" ref={paletteMenuRef}>
            <button
              type="button"
              onClick={() => setPaletteMenuOpen((prev) => !prev)}
              aria-label="Cambiar paleta de colores"
              aria-expanded={paletteMenuOpen}
              aria-haspopup="menu"
              title={`Paleta: ${activePalette.label}`}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-sand hover:text-ink"
            >
              <Palette className="h-4 w-4" />
              <span
                aria-hidden="true"
                className="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full ring-1 ring-white dark:ring-black/40"
                style={{
                  backgroundColor:
                    theme === "dark" ? activePalette.darkSwatch : activePalette.lightSwatch,
                }}
              />
            </button>

            {paletteMenuOpen && (
              <div
                role="menu"
                className="card-surface absolute right-0 z-50 mt-2 w-44 p-1.5 shadow-elevated"
              >
                {PALETTE_OPTIONS.map((opt) => {
                  const selected = opt.id === palette;
                  const swatch = theme === "dark" ? opt.darkSwatch : opt.lightSwatch;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        setPalette(opt.id);
                        setPaletteMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        selected ? "bg-accent-soft text-accent" : "text-ink hover:bg-sand"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-full border border-black/10 dark:border-white/20"
                          style={{ backgroundColor: swatch }}
                        />
                        <span>{opt.label}</span>
                      </span>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={toggleGlass}
            aria-pressed={glass}
            aria-label={glass ? "Desactivar efecto cristal" : "Activar efecto cristal"}
            title={glass ? "Glassmorphism activo" : "Activar glassmorphism"}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
              glass
                ? "bg-accent-soft text-accent hover:opacity-85"
                : "text-ink-muted hover:bg-sand hover:text-ink"
            }`}
          >
            <Layers className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-sand hover:text-ink"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {isLoading ? (
            <div className="h-9 w-36 animate-pulse rounded-xl bg-sand" />
          ) : user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-label="Menú de usuario"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent transition-opacity hover:opacity-85"
              >
                {user.name.charAt(0).toUpperCase()}
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="card-surface absolute right-0 z-50 mt-2 w-60 p-1.5 shadow-elevated"
                >
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                  </div>
                  <div className="my-1 border-t border-sand-border" />
                  <Link
                    href="/wishlist"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-sand"
                  >
                    <Heart className="h-4 w-4 text-ink-muted" />
                    <span>Mi Wishlist</span>
                  </Link>
                  <div className="my-1 border-t border-sand-border" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Salir</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                <LogIn className="h-4 w-4" />
                <span>Log In</span>
              </Link>
              <Link href="/register" className="btn-primary">
                <UserPlus className="h-4 w-4" />
                <span>Registrarse</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile theme & menu buttons */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={toggleGlass}
            aria-pressed={glass}
            aria-label={glass ? "Desactivar efecto cristal" : "Activar efecto cristal"}
            className={`inline-flex items-center justify-center rounded-xl p-2 transition-colors ${
              glass
                ? "bg-accent-soft text-accent"
                : "text-ink-muted hover:bg-sand hover:text-ink"
            }`}
          >
            <Layers className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            className="inline-flex items-center justify-center rounded-xl p-2 text-ink-muted hover:bg-sand hover:text-ink"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Abrir menú"
            className="inline-flex items-center justify-center rounded-xl p-2 text-ink hover:bg-sand"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-sand-border bg-surface/90 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active ? "bg-sand text-ink" : "text-ink-muted hover:bg-sand/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 border-t border-sand-border pt-4">
            <p className="mb-2 px-1 text-xs font-medium text-ink-muted">Paleta de colores</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PALETTE_OPTIONS.map((opt) => {
                const selected = opt.id === palette;
                const swatch = theme === "dark" ? opt.darkSwatch : opt.lightSwatch;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPalette(opt.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-sand-border bg-canvas/60 text-ink hover:bg-sand"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-black/10 dark:border-white/20"
                        style={{ backgroundColor: swatch }}
                      />
                      <span>{opt.label}</span>
                    </span>
                    {selected && <Check className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-4 border-t border-sand-border pt-4">
            {user ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 px-2 text-sm">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                  </div>
                </div>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  <Heart className="h-4 w-4" />
                  Ir a mi Wishlist
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary w-full text-danger hover:bg-red-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary w-full"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
