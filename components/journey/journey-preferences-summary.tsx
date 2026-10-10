import Link from "next/link";
import { PencilIcon } from "lucide-react";
import { getDestination } from "@/lib/destinations";
import { findDestinationPricing } from "@/lib/journey/data-access";
import { eligibilityLabel } from "@/lib/journey/pricing";
import {
  formatBudget,
  formatDuration,
  formatVisitDate,
  preferencesToSearchParams,
} from "@/lib/journey-preferences";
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
  const interestLabels = preferences.interests.map(
    (id) => interestOptions.find((option) => option.value === id)?.label ?? id,
  );

  const entryPriceClass =
    preferences.visitorCategory === "international"
      ? (eligibilityLabel(
          findDestinationPricing(preferences.destination),
          preferences.visitorCategory,
          preferences.pricingEligibility ?? {},
        ) ?? "More details needed")
      : null;

  const items: SummaryItem[] = [
    { label: "Destination", value: getDestination(preferences.destination)?.name ?? preferences.destination },
    {
      label: "Visitor category",
      value: visitorCategories.find((category) => category.value === preferences.visitorCategory)?.label,
    },
    ...(entryPriceClass ? [{ label: "Entry price class", value: entryPriceClass }] : []),
    { label: "Visit date", value: formatVisitDate(preferences.visitDate) },
    { label: "Start time", value: preferences.startTime },
    { label: "Available time", value: formatDuration(preferences.availableMinutes) },
    { label: "Interests", value: interestLabels.join(" · ") },
    { label: "Budget", value: formatBudget(preferences.budgetJOD) },
  ];

  return (
    <section className="jr-summary" aria-labelledby="jr-summary-heading">
      <div className="jr-summary-title">
        {outcome ? <p className="jr-summary-kicker">Your journey</p> : null}
        <h2 id="jr-summary-heading">Your visit preferences</h2>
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
        <dl className="jr-plan-note" aria-label="Journey totals">
          <div className="jr-plan-count"><dt>Selected stops</dt><dd>{outcome.stopCount}</dd></div>
          <div><dt>Planned time</dt><dd>{formatDuration(outcome.plannedMinutes)}</dd></div>
          {outcome.remainingMinutes !== null ? (
            <div><dt>Remaining time</dt><dd>{outcome.remainingMinutes === 0 ? "None" : formatDuration(outcome.remainingMinutes)}</dd></div>
          ) : null}
          <div>
            <dt>Verified planned costs</dt>
            <dd>{outcome.verifiedCostJOD === null ? "Not yet confirmed" : formatBudget(outcome.verifiedCostJOD)}</dd>
            <dd className="jr-plan-qualifier">
              Not a full-trip total{outcome.hasUnconfirmedCosts ? " · some costs not yet confirmed" : ""}
            </dd>
          </div>
        </dl>
      ) : null}
      <div className="jr-summary-edit">
        <Link href={`/plan?${preferencesToSearchParams(preferences)}`} className="jr-edit-link">
          <PencilIcon aria-hidden="true" />
          Edit Preferences
        </Link>
      </div>
    </section>
  );
}
