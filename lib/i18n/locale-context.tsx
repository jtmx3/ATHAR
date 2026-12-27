"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { isRtl, LOCALES, type Locale, t } from "./translations";

type LocaleContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (next: Locale) => void;
};

const STORAGE_KEY = "athar-locale";
const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  dir: "ltr",
  setLocale: () => {},
});

function isValidLocale(value: string | null): value is Locale {
  return value === "en" || value === "ar" || value === "fr";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  // Restore saved locale on client mount to prevent SSR hydration mismatch
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLocale(saved) && saved !== "en") {
        window.requestAnimationFrame(() => setLocaleState(saved));
      }
    } catch { /* ignore storage errors */ }
  }, []);

  // Synchronize root <html> dir & lang per bidirectional engineering rules
  useEffect(() => {
    const dir = isRtl(locale) ? "rtl" : "ltr";
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    const nextDir = isRtl(next) ? "rtl" : "ltr";
    document.documentElement.setAttribute("dir", nextDir);
    document.documentElement.setAttribute("lang", next);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch { /* ignore */ }
  }, []);

  const dir = isRtl(locale) ? "rtl" : "ltr";

  return (
    <LocaleContext.Provider value={{ locale, dir, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

export function LanguageSwitcher({ variant = "site" }: { variant?: "site" | "hud" }) {
  const { locale, setLocale } = useLocale();
  return (
    <div
      className={variant === "hud" ? "a3d-lang-switch" : "inline-flex items-center rounded-md border border-border/80 bg-background/80 p-0.5"}
      role="group"
      aria-label={t(locale, "languageLabel")}
    >
      {LOCALES.map((entry) => {
        const active = entry.code === locale;
        return (
          <button
            key={entry.code}
            type="button"
            onClick={() => setLocale(entry.code)}
            aria-pressed={active}
            aria-label={entry.label}
            className={
              variant === "hud"
                ? `a3d-lang-btn${active ? " is-active" : ""}`
                : `cursor-pointer rounded px-2.5 py-1 text-xs font-semibold transition-colors ${active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`
            }
          >
            {entry.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}
