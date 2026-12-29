"use client";

import { CoinsIcon } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import { CURRENCIES, type CurrencyCode, isCurrencyCode } from "./currencies";

const STORAGE_KEY = "athar:currency:v1";

type CurrencyContextValue = {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
};

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "JOD",
  setCurrency: () => {},
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("JOD");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && isCurrencyCode(saved)) {
        const raf = window.requestAnimationFrame(() => setCurrencyState(saved));
        return () => window.cancelAnimationFrame(raf);
      }
    } catch {
      // Ignore storage access errors in private mode.
    }
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage quota errors.
    }
  }, []);

  const value = useMemo(() => ({ currency, setCurrency }), [currency, setCurrency]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  return useContext(CurrencyContext);
}

export function CurrencySwitcher({ variant = "header" }: { variant?: "header" | "drawer" }) {
  const { currency, setCurrency } = useCurrency();
  const { locale } = useLocale();
  const label = t(locale, "currencyLabel");

  if (variant === "drawer") {
    return (
      <div className="flex flex-col gap-1.5 border-t border-border/70 px-6 py-4">
        <label
          htmlFor="athar-currency-drawer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
        >
          <CoinsIcon className="size-3.5 text-primary" aria-hidden="true" />
          <span>{label}</span>
        </label>
        <select
          id="athar-currency-drawer"
          value={currency}
          onChange={(e) => {
            if (isCurrencyCode(e.target.value)) setCurrency(e.target.value);
          }}
          className="min-h-10 w-full rounded-sm border border-border bg-surface px-2.5 py-1.5 text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.name[locale]} ({c.symbol[locale]})
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center">
      <label htmlFor="athar-currency-header" className="sr-only">
        {label}
      </label>
      <select
        id="athar-currency-header"
        aria-label={label}
        title={label}
        value={currency}
        onChange={(e) => {
          if (isCurrencyCode(e.target.value)) setCurrency(e.target.value);
        }}
        dir="ltr"
        className="h-9 cursor-pointer rounded-sm border border-border bg-surface/80 px-2 text-xs font-semibold tracking-wide text-foreground transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.code} · {c.name[locale]}
          </option>
        ))}
      </select>
    </div>
  );
}
