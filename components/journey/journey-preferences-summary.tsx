"use client";

import Link from "next/link";
import { PencilIcon } from "lucide-react";
import { getDestination } from "@/lib/destinations";
import { findDestinationPricing } from "@/lib/journey/data-access";
import { eligibilityLabel } from "@/lib/journey/pricing";
import { preferencesToSearchParams } from "@/lib/journey-preferences";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedBudget,
  formatLocalizedHours,
  formatLocalizedVisitDate,
  getLocalizedDestinationName,
  getLocalizedInterest,
  getLocalizedVisitorCategory,
  t,
} from "@/lib/i18n/translations";
import {
  interestOptions,
  visitorCategories,
  type JourneyPreferences,
} from "@/types/journey";

type SummaryItem = { label: string; value: React.ReactNode };

/** Engine/report-derived journey totals; the summary never recomputes them. */
export type JourneyOutcomeSummary = {
  stopCount: number;
  plannedMinutes: number;
  remainingMinutes: number | null;
  /** null when no verified price record exists; unknown prices are never shown as zero. */
  verifiedCostJOD: number | null;
  hasUnconfirmedCosts: boolean;
};

export function JourneyPreferencesSummary({
  preferences,
  outcome,
}: {
  preferences: JourneyPreferences;
  outcome?: JourneyOutcomeSummary;
}) {
  const { locale } = useLocale();
  const interestLabels = preferences.interests.map((id) =>
    getLocalizedInterest(locale, id, interestOptions.find((option) => option.value === id)?.label ?? id),
  );

  const entryPriceClass =
    preferences.visitorCategory === "international"
      ? (eligibilityLabel(
          findDestinationPricing(preferences.destination),
          preferences.visitorCategory,
          preferences.pricingEligibility ?? {},
        ) ?? t(locale, "jrNotYetConfirmed"))
      : null;

  const destinationRaw = getDestination(preferences.destination)?.name ?? preferences.destination;
  const visitorRaw = visitorCategories.find((category) => category.value === preferences.visitorCategory)?.label ?? preferences.visitorCategory;

  const items: SummaryItem[] = [
    { label: t(locale, "jrSummaryDest"), value: getLocalizedDestinationName(locale, preferences.destination, destinationRaw) },
    { label: t(locale, "jrSummaryVisitor"), value: getLocalizedVisitorCategory(locale, preferences.visitorCategory, visitorRaw) },
    ...(entryPriceClass ? [{ label: t(locale, "jrSummaryEntryClass"), value: entryPriceClass }] : []),
    { label: t(locale, "jrSummaryDate"), value: formatLocalizedVisitDate(locale, preferences.visitDate) },
    { label: t(locale, "jrSummaryStart"), value: <span dir="ltr">{preferences.startTime}</span> },
    { label: t(locale, "jrSummaryAvail"), value: formatLocalizedHours(locale, preferences.availableMinutes) },
    { label: t(locale, "jrSummaryInterests"), value: interestLabels.join(" · ") },
    { label: t(locale, "jrSummaryBudget"), value: formatLocalizedBudget(locale, preferences.budgetJOD) },
  ];

  return (
    <section className="jr-summary" aria-labelledby="jr-summary-heading">
      <div className="jr-summary-title">
        {outcome ? <p className="jr-summary-kicker">{t(locale, "jrSummaryKicker")}</p> : null}
        <h2 id="jr-summary-heading">{t(locale, "jrSummaryHeading")}</h2>
      </div>
      <dl className="jr-summary-fields">
        {items.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      {outcome ? (
        <dl className="jr-plan-note" aria-label={t(locale, "jrSummaryKicker")}>
          <div className="jr-plan-count"><dt>{t(locale, "jrSelectedStops")}</dt><dd>{outcome.stopCount}</dd></div>
          <div><dt>{t(locale, "jrPlannedTime")}</dt><dd>{formatLocalizedHours(locale, outcome.plannedMinutes)}</dd></div>
          {outcome.remainingMinutes !== null ? (
            <div><dt>{t(locale, "jrRemainingTime")}</dt><dd>{outcome.remainingMinutes === 0 ? t(locale, "jrNone") : formatLocalizedHours(locale, outcome.remainingMinutes)}</dd></div>
          ) : null}
          <div>
            <dt>{t(locale, "jrVerifiedCosts")}</dt>
            <dd>{outcome.verifiedCostJOD === null ? t(locale, "jrNotYetConfirmed") : formatLocalizedBudget(locale, outcome.verifiedCostJOD)}</dd>
            <dd className="jr-plan-qualifier">
              {t(locale, "jrNotFullTrip")}{outcome.hasUnconfirmedCosts ? ` · ${t(locale, "jrSomeCostsUnconfirmed")}` : ""}
            </dd>
          </div>
        </dl>
      ) : null}
      <div className="jr-summary-edit">
        <Link href={`/plan?${preferencesToSearchParams(preferences)}`} className="jr-edit-link">
          <PencilIcon aria-hidden="true" />
          {t(locale, "jrEditPreferences")}
        </Link>
      </div>
    </section>
  );
}
