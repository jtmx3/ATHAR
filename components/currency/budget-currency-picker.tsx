"use client";

import { ChevronDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CURRENCIES, getCurrency, type CurrencyCode } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

export function BudgetCurrencyPicker({
  id = "budget-currency",
  compact = false,
}: {
  id?: string;
  compact?: boolean;
}) {
  const { currency, setCurrency } = useCurrency();
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const activeDef = getCurrency(currency);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleSelect = (code: CurrencyCode) => {
    setCurrency(code);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={`athar-bcp${compact ? " is-compact" : ""}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t(locale, "currencyLabel")}: ${activeDef.name[locale]}`}
        onClick={() => setOpen((v) => !v)}
        className="athar-bcp-trigger"
      >
        <span className="athar-bcp-code">{activeDef.symbol[locale]}</span>
        <ChevronDownIcon className="athar-bcp-chev" aria-hidden="true" />
      </button>

      {open ? (
        <ul role="listbox" aria-label={t(locale, "currencyLabel")} className="athar-bcp-menu">
          {CURRENCIES.map((item) => {
            const selected = item.code === currency;
            return (
              <li key={item.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.code)}
                  className={`athar-bcp-option${selected ? " is-selected" : ""}`}
                >
                  <span className="athar-bcp-opt-name">{item.name[locale]}</span>
                  <span className="athar-bcp-opt-code" dir="ltr">
                    {item.code} · {item.symbol[locale]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
