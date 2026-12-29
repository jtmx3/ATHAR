import {
  formatCurrencyAmount,
  formatJodPriceInCurrency,
  getCurrency,
  type CurrencyCode,
} from "@/lib/currency/currencies";
import { findDestinationPricing } from "@/lib/journey/data-access";
import { PLANNED_VISIT_DAYS } from "@/lib/journey/engine/cost";
import { previewEntryPrice } from "@/lib/journey/pricing";
import type { POIId } from "@/lib/journey/types";
import type { Locale } from "@/lib/i18n/translations";
import type { DestinationId } from "@/types/destination";
import type { PricingEligibilityAnswers, VisitorCategory } from "@/types/journey";

export type VisitorEntryTicketResolution =
  | {
      status: "verified";
      amountJOD: number;
      eligibilityId: string | null;
      eligibilityLabel: string | null;
      ticketType: string | null;
    }
  | {
      status: "ambiguous" | "needs-information" | "unavailable";
      amountJOD: null;
      eligibilityId: null;
      eligibilityLabel: null;
      ticketType: null;
    };

/**
 * Resolves the visitor's real official Petra daytime entry ticket (JOD) based on
 * nationality/category and eligibility answers. Uses official Visit Petra / PDTRA
 * rules stored in `petraPricing`. Falls back to a neutral ISO date only for live
 * previewing when the visitor has not picked a date yet in Step 03.
 */
export function resolveVisitorEntryTicketJod({
  destination,
  visitorCategory,
  answers = {},
  visitDate,
}: {
  destination: DestinationId | string;
  visitorCategory: VisitorCategory | string;
  answers?: PricingEligibilityAnswers;
  visitDate?: string | null;
}): VisitorEntryTicketResolution {
  if (visitorCategory !== "jordanian" && visitorCategory !== "international") {
    return {
      status: "unavailable",
      amountJOD: null,
      eligibilityId: null,
      eligibilityLabel: null,
      ticketType: null,
    };
  }

  // Official PDTRA / Visit Petra nationality-first pricing rules (petra):
  if (destination === "petra") {
    if (visitorCategory === "jordanian") {
      return {
        status: "verified",
        amountJOD: 1,
        eligibilityId: "petra-jordanian",
        eligibilityLabel: "Jordanians",
        ticketType: "General ticket",
      };
    }
    if (answers.residentInJordan === "yes") {
      return {
        status: "verified",
        amountJOD: 10,
        eligibilityId: "petra-resident",
        eligibilityLabel: "Residents",
        ticketType: "General ticket",
      };
    }
    if (answers.temporaryPassportHolder === "yes") {
      return {
        status: "verified",
        amountJOD: 10,
        eligibilityId: "petra-temporary-passport-holder",
        eligibilityLabel: "Temporary Passport Holders",
        ticketType: "General ticket",
      };
    }
    if (answers.arabNationality === "yes") {
      return {
        status: "verified",
        amountJOD: 30,
        eligibilityId: "petra-arab",
        eligibilityLabel: "Arabs",
        ticketType: "General ticket",
      };
    }
    if (answers.staysOvernightInJordan === "yes") {
      return {
        status: "verified",
        amountJOD: 50,
        eligibilityId: "petra-accommodated-visitor",
        eligibilityLabel: "Accommodated Visitors",
        ticketType: "One Day",
      };
    }
    if (answers.staysOvernightInJordan === "no") {
      return {
        status: "verified",
        amountJOD: 90,
        eligibilityId: "petra-non-accommodated-visitor",
        eligibilityLabel: "Non-Accommodated Visitors in Jordan",
        ticketType: "One Day Visit",
      };
    }
  }

  const pricing = findDestinationPricing(destination as DestinationId);
  const safeDate =
    visitDate && /^\d{4}-\d{2}-\d{2}$/.test(visitDate)
      ? visitDate
      : new Date().toISOString().slice(0, 10);

  const preview = previewEntryPrice({
    pricing,
    visitorCategory,
    answers,
    visitDate: safeDate,
    visitDays: PLANNED_VISIT_DAYS,
  });

  if (preview.status === "verified") {
    const matchedClass = pricing.eligibilityCategories.find(
      (cat) => cat.label === preview.eligibilityLabel,
    );
    return {
      status: "verified",
      amountJOD: preview.amountJOD,
      eligibilityId: matchedClass?.id ?? null,
      eligibilityLabel: preview.eligibilityLabel,
      ticketType: null,
    };
  }
  if (preview.status === "ambiguous") {
    return {
      status: "ambiguous",
      amountJOD: null,
      eligibilityId: null,
      eligibilityLabel: null,
      ticketType: null,
    };
  }
  return {
    status: "needs-information",
    amountJOD: null,
    eligibilityId: null,
    eligibilityLabel: null,
    ticketType: null,
  };
}

/** Converts an entered budget string in any supported currency to JOD. */
export function convertBudgetInputToJod(rawAmount: string, currency: CurrencyCode): string {
  const trimmed = rawAmount.trim();
  if (!trimmed) return "";
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric) || numeric < 0) return trimmed;
  if (currency === "JOD") return trimmed;
  const jod = numeric * getCurrency(currency).jodPerUnit;
  const rounded = Number(jod.toFixed(2));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

/**
 * Real official Petra ticket requirement per landmark.
 * - The Petra Museum (`petra-museum`) is outside the main archaeological gate and requires no ticket.
 * - The 13 inner Petra monuments are included under the visitor's single Petra daytime entry ticket
 *   (no separate ticket per monument).
 */
export type LandmarkTicketInfo = {
  requiresTicket: boolean;
  /** Short badge for schematic nodes, timeline pills, and map popups. */
  badge: string;
  /** Full honest disclosure shown in the inspector and timeline details. */
  detail: string;
};

export function getLandmarkTicketInfo({
  poiId,
  entryTicketJod,
  locale,
  currency,
}: {
  poiId: POIId;
  entryTicketJod: number | null;
  locale: Locale;
  currency: CurrencyCode;
}): LandmarkTicketInfo {
  if (poiId === "petra-museum") {
    if (locale === "ar") {
      return {
        requiresTicket: false,
        badge: "لا يتطلب تذكرة",
        detail: "لا يتطلب تذكرة دخول (دخول مجاني خارج بوابة المحمية الأثرية).",
      };
    }
    if (locale === "fr") {
      return {
        requiresTicket: false,
        badge: "Sans billet",
        detail: "Aucun billet requis (accès gratuit près du centre des visiteurs).",
      };
    }
    return {
      requiresTicket: false,
      badge: "No ticket required",
      detail: "No ticket required (free access beside the Visitor Center).",
    };
  }

  if (entryTicketJod !== null) {
    const formatted = formatJodPriceInCurrency(entryTicketJod, currency, locale);
    const shortAmount =
      currency === "JOD"
        ? formatCurrencyAmount(entryTicketJod, "JOD", locale)
        : formatted;
    if (locale === "ar") {
      return {
        requiresTicket: true,
        badge: `تذكرة البترا: ${shortAmount}`,
        detail: `مشمول ضمن تذكرة دخول البترا النهارية (${formatted}) — لا يتطلب تذكرة منفصلة لهذا المعلم.`,
      };
    }
    if (locale === "fr") {
      return {
        requiresTicket: true,
        badge: `Billet Pétra : ${shortAmount}`,
        detail: `Inclus dans le billet d'entrée de Pétra (${formatted}) — aucun billet séparé requis.`,
      };
    }
    return {
      requiresTicket: true,
      badge: `Petra ticket: ${shortAmount}`,
      detail: `Included in your Petra daytime entry ticket (${formatted}) — no separate monument ticket.`,
    };
  }

  if (locale === "ar") {
    return {
      requiresTicket: true,
      badge: "يتطلب تذكرة دخول البترا",
      detail: "مشمول ضمن تذكرة دخول البترا النهارية (أكمل فئة الزائر لمعرفة السعر الدقيق) — لا يتطلب تذكرة منفصلة.",
    };
  }
  if (locale === "fr") {
    return {
      requiresTicket: true,
      badge: "Billet d'entrée Pétra requis",
      detail: "Inclus dans le billet d'entrée de Pétra (précisez votre catégorie pour le tarif exact).",
    };
  }
  return {
    requiresTicket: true,
    badge: "Petra entry ticket required",
    detail: "Included in the Petra daytime entry ticket (complete visitor eligibility for exact price).",
  };
}

export function getLocalizedEligibilityClassLabel(
  eligibilityId: string | null,
  fallback: string | null,
  locale: Locale,
): string {
  const labels: Record<string, Record<Locale, string>> = {
    "petra-jordanian": { en: "Jordanian citizens", ar: "المواطنون الأردنيون", fr: "Citoyens jordaniens" },
    "petra-resident": { en: "Residents in Jordan", ar: "المقيمون في الأردن", fr: "Résidents en Jordanie" },
    "petra-temporary-passport-holder": { en: "Temporary passport holders", ar: "حملة الجواز المؤقت", fr: "Passeport temporaire" },
    "petra-arab": { en: "Arab nationals", ar: "الزوار العرب", fr: "Ressortissants arabes" },
    "petra-accommodated-visitor": { en: "International (overnight)", ar: "زائر دولي (مبيت)", fr: "International (avec nuitée)" },
    "petra-non-accommodated-visitor": { en: "International (day visit)", ar: "زائر دولي (دون مبيت)", fr: "International (sans nuitée)" },
  };
  if (eligibilityId && labels[eligibilityId]) return labels[eligibilityId][locale];
  return fallback ?? "";
}
