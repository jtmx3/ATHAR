import type { Locale, LocalizedText } from "@/lib/i18n/translations";

export type CurrencyCode =
  | "JOD"
  | "USD"
  | "EUR"
  | "SAR"
  | "AED"
  | "KWD"
  | "QAR"
  | "BHD"
  | "OMR";

export type CurrencyDefinition = {
  code: CurrencyCode;
  /** Indicative value of 1 unit of this currency in Jordanian Dinars (CBJ reference). */
  jodPerUnit: number;
  decimals: number;
  name: LocalizedText;
  symbol: LocalizedText;
};

/** Central Bank of Jordan official USD peg reference (1 USD ≈ 0.709 JOD). */
export const USD_TO_JOD = 0.709;

export const CURRENCIES: readonly CurrencyDefinition[] = [
  {
    code: "JOD",
    jodPerUnit: 1,
    decimals: 2,
    name: { en: "Jordanian Dinar", ar: "الدينار الأردني", fr: "Dinar jordanien" },
    symbol: { en: "JOD", ar: "د.أ", fr: "JOD" },
  },
  {
    code: "USD",
    jodPerUnit: USD_TO_JOD,
    decimals: 0,
    name: { en: "US Dollar", ar: "الدولار الأمريكي", fr: "Dollar américain" },
    symbol: { en: "$", ar: "$", fr: "$" },
  },
  {
    code: "EUR",
    jodPerUnit: 0.758,
    decimals: 0,
    name: { en: "Euro", ar: "اليورو الأوروبي", fr: "Euro" },
    symbol: { en: "€", ar: "€", fr: "€" },
  },
  {
    code: "SAR",
    jodPerUnit: 0.18907,
    decimals: 0,
    name: { en: "Saudi Riyal", ar: "الريال السعودي", fr: "Riyal saoudien" },
    symbol: { en: "SAR", ar: "ر.س", fr: "SAR" },
  },
  {
    code: "AED",
    jodPerUnit: 0.19306,
    decimals: 0,
    name: { en: "UAE Dirham", ar: "الدرهم الإماراتي", fr: "Dirham des ÉAU" },
    symbol: { en: "AED", ar: "د.إ", fr: "AED" },
  },
  {
    code: "KWD",
    jodPerUnit: 2.269,
    decimals: 1,
    name: { en: "Kuwaiti Dinar", ar: "الدينار الكويتي", fr: "Dinar koweïtien" },
    symbol: { en: "KWD", ar: "د.ك", fr: "KWD" },
  },
  {
    code: "QAR",
    jodPerUnit: 0.19478,
    decimals: 0,
    name: { en: "Qatari Riyal", ar: "الريال القطري", fr: "Riyal qatari" },
    symbol: { en: "QAR", ar: "ر.ق", fr: "QAR" },
  },
  {
    code: "BHD",
    jodPerUnit: 1.8856,
    decimals: 1,
    name: { en: "Bahraini Dinar", ar: "الدينار البحريني", fr: "Dinar bahreïni" },
    symbol: { en: "BHD", ar: "د.ب", fr: "BHD" },
  },
  {
    code: "OMR",
    jodPerUnit: 1.8439,
    decimals: 1,
    name: { en: "Omani Rial", ar: "الريال العماني", fr: "Rial omanais" },
    symbol: { en: "OMR", ar: "ر.ع", fr: "OMR" },
  },
] as const;

const CURRENCY_MAP = new Map<CurrencyCode, CurrencyDefinition>(
  CURRENCIES.map((c) => [c.code, c]),
);

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === "string" && CURRENCY_MAP.has(value as CurrencyCode);
}

export function getCurrency(code: CurrencyCode): CurrencyDefinition {
  return CURRENCY_MAP.get(code) ?? CURRENCIES[0];
}

export function convertFromJod(amountJod: number, target: CurrencyCode): number {
  if (target === "JOD") return amountJod;
  return amountJod / getCurrency(target).jodPerUnit;
}

export function convertFromUsd(amountUsd: number, target: CurrencyCode): number {
  if (target === "USD") return amountUsd;
  return convertFromJod(amountUsd * USD_TO_JOD, target);
}

function formatNumberForCurrency(value: number, def: CurrencyDefinition): string {
  if (def.decimals === 0) return String(Math.round(value));
  if (Number.isInteger(value)) return String(value);
  const rounded = Number(value.toFixed(def.decimals));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(def.decimals);
}

export function formatCurrencyAmount(
  amount: number,
  code: CurrencyCode,
  locale: Locale,
  options?: { approximate?: boolean },
): string {
  const def = getCurrency(code);
  const prefix = options?.approximate ? "~" : "";
  const formatted = formatNumberForCurrency(amount, def);
  const sym = def.symbol[locale];
  if (code === "USD" || code === "EUR") {
    return `${prefix}${sym}${formatted}`;
  }
  return `${prefix}${formatted} ${sym}`;
}

export function formatJodPriceInCurrency(
  amountJod: number,
  target: CurrencyCode,
  locale: Locale,
): string {
  const jodText = formatCurrencyAmount(amountJod, "JOD", locale);
  if (target === "JOD") return jodText;
  const converted = convertFromJod(amountJod, target);
  const convertedText = formatCurrencyAmount(converted, target, locale, { approximate: true });
  return `${convertedText} (${jodText})`;
}

export function formatUsdRangeInCurrency(
  minUsd: number,
  maxUsd: number,
  target: CurrencyCode,
  locale: Locale,
): string {
  const def = getCurrency(target);
  const isApprox = target !== "USD";
  const minVal = convertFromUsd(minUsd, target);
  const maxVal = convertFromUsd(maxUsd, target);
  const minNum = formatNumberForCurrency(minVal, def);
  const maxNum = formatNumberForCurrency(maxVal, def);
  const sym = def.symbol[locale];
  const prefix = isApprox ? "~" : "";
  if (target === "USD" || target === "EUR") {
    return `${prefix}${sym}${minNum} – ${sym}${maxNum}`;
  }
  return `${prefix}${minNum} – ${maxNum} ${sym}`;
}
