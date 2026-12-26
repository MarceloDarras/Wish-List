import type { Currency, WishCategory, WishPriority } from "@/types/wishlist";

export const DEMO_EMAIL = "demo@wishly.app";
export const DEMO_PASSWORD = "Demo1234!";
export const MAX_WISHLIST_ITEMS = 10;

export const CATEGORIES: WishCategory[] = [
  "Tecnología",
  "Hogar",
  "Moda",
  "Libros",
  "Experiencias",
  "Otros",
];

export const CURRENCIES: Currency[] = ["CLP", "USD", "ARS", "EUR", "MXN"];

export const PRIORITIES: Array<{ value: WishPriority; label: string }> = [
  { value: "alta", label: "Prioridad alta" },
  { value: "media", label: "Prioridad media" },
  { value: "baja", label: "Prioridad baja" },
];

export function formatPrice(amount: number | undefined, currency: Currency): string {
  if (amount === undefined || Number.isNaN(amount)) return "Sin precio";
  const localeMap: Record<Currency, string> = {
    CLP: "es-CL",
    USD: "en-US",
    ARS: "es-AR",
    EUR: "es-ES",
    MXN: "es-MX",
  };
  return new Intl.NumberFormat(localeMap[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "ARS" || currency === "CLP" ? 0 : 2,
  }).format(amount);
}

export function getPriorityMeta(priority: WishPriority): {
  label: string;
  badgeClass: string;
  rank: number;
} {
  switch (priority) {
    case "alta":
      return {
        label: "Alta",
        badgeClass: "bg-accent-soft text-accent border-accent/20",
        rank: 3,
      };
    case "media":
      return {
        label: "Media",
        badgeClass:
          "bg-amber-100/80 text-amber-900 border-amber-300/70 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
        rank: 2,
      };
    case "baja":
      return {
        label: "Baja",
        badgeClass: "bg-sand text-ink-muted border-sand-border",
        rank: 1,
      };
  }
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: string;
  checks: {
    length: boolean;
    upper: boolean;
    number: boolean;
  };
} {
  const checks = {
    length: password.length >= 8,
    upper: /[A-ZÁÉÍÓÚÑ]/.test(password),
    number: /\d/.test(password),
  };
  const score = [checks.length, checks.upper, checks.number].filter(Boolean).length;
  const label =
    score === 0 ? "Muy débil" : score === 1 ? "Débil" : score === 2 ? "Aceptable" : "Segura";
  return { score, label, checks };
}

export function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
