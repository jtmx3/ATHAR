"use client";

import Image from "next/image";
import { getDestination } from "@/lib/destinations";
import { formatBudget } from "@/lib/journey-preferences";
import { describeCostFeasibility } from "@/lib/journey/engine/cost-messaging";
import type { JourneyResult } from "@/lib/journey/engine/types";
import type { StopInterpretation } from "@/lib/journey/interpretation";
import type { JourneyReport } from "@/lib/journey/report/types";
import type { JourneySpatialView } from "@/lib/journey/spatial/journey-spatial-view";
import type { DataConfidence, POIId } from "@/lib/journey/types";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedHours,
  formatLocalizedVisitDate,
  getLocalizedDestinationName,
  getLocalizedInterest,
  t,
} from "@/lib/i18n/translations";
import { interestOptions, type JourneyPreferences } from "@/types/journey";
import { JourneyPreferencesSummary, type JourneyOutcomeSummary } from "../journey-preferences-summary";
import type { POINameLookup } from "./format";
import { JourneyFailureState } from "./journey-failure-state";
import { JourneyReportView } from "./journey-report-view";
import { JourneyRouteExplorer } from "./journey-route-explorer";
import { PetraEmergencyCard } from "./petra-emergency-card";

function DataConfidenceNotice({ result }: { result: JourneyResult }) {
  const { locale } = useLocale();
  const { dataQuality } = result;
  if (dataQuality.fullyVerified) return null;
  const hasUnverifiedAvailability = result.stops.some((s) => s.availability.status === "unverified");
  const costNotice = describeCostFeasibility(result.cost, formatBudget).notice;

  return (
    <div className="jr-notice" role="note">
      <p className="jr-notice-title">{t(locale, "jrProtoNoticeTitle")}</p>
      <ul>
        {dataQuality.usesDemoData ? (
          <li>{t(locale, "jrProtoDemoBullet")}</li>
        ) : null}
        {hasUnverifiedAvailability ? (
          <li>{t(locale, "jrProtoHoursBullet")}</li>
        ) : null}
        {costNotice ? <li>{costNotice}</li> : null}
      </ul>
    </div>
  );
}

export function JourneyResultView({
  result,
  preferences,
  names,
  report = null,
  spatialView = null,
  interpretations = {},
}: {
  result: JourneyResult;
  preferences: JourneyPreferences;
  names: POINameLookup;
  report?: JourneyReport | null;
  spatialView?: JourneySpatialView | null;
  interpretations?: Record<POIId, StopInterpretation>;
}) {
  const { locale } = useLocale();

  if (result.status !== "success") {
    return (
      <div className="jr-result">
        <h1 className="sr-only">{t(locale, "jrEyebrow")}</h1>
        <JourneyFailureState result={result} />
        <JourneyPreferencesSummary preferences={preferences} />
      </div>
    );
  }

  const destinationRaw = getDestination(preferences.destination)?.name ?? preferences.destination;
  const destination = getLocalizedDestinationName(locale, preferences.destination, destinationRaw);
  const interests = preferences.interests.map((id) =>
    getLocalizedInterest(locale, id, interestOptions.find((option) => option.value === id)?.label ?? id),
  );
  const stopCount = result.stops.length;
  const visitDurationConfidence: Record<POIId, DataConfidence> = Object.fromEntries(
    (report?.selection.stops ?? []).map((stop) => [stop.poiId, stop.confidence.visitDuration.confidence]),
  );
  const outcome: JourneyOutcomeSummary = {
    stopCount,
    plannedMinutes: report?.summary.plannedMinutes ?? result.totalJourneyMinutes,
    remainingMinutes: report?.summary.unusedMinutes ?? null,
    verifiedCostJOD: report?.cost.hasVerifiedPriceRecords ? report.cost.verifiedTotalJOD : null,
    hasUnconfirmedCosts: report ? report.cost.hasUnknownCosts || report.cost.hasUnconfirmedCosts : true,
  };
  const vocabulary = [
    { label: t(locale, "confVerified"), meaning: t(locale, "confVerifiedDesc") },
    { label: t(locale, "confEstimated"), meaning: t(locale, "confEstimatedDesc") },
    { label: t(locale, "confDemo"), meaning: t(locale, "confDemoDesc") },
    { label: t(locale, "confUnknown"), meaning: t(locale, "confUnknownDesc") },
  ];

  return (
    <div className="jr-result">
      <header className="jr-hero">
        <div>
          <p className="jr-eyebrow">{t(locale, "jrEyebrow")} <i aria-hidden="true" /> {t(locale, "jrRouteSuffix")} {destination}</p>
          <h1 className="jr-title">{t(locale, "jrTitlePrefix")} {destination} <em>{t(locale, "jrTitleEm")}</em></h1>
          <p className="jr-subtitle">
            {stopCount} {stopCount === 1 ? t(locale, "visitsSingular") : t(locale, "visitsPlural")} · {interests.join(", ")} —{" "}
            {formatLocalizedVisitDate(locale, preferences.visitDate)} · {t(locale, "fromPrefix")} <span dir="ltr">{preferences.startTime}</span> · {formatLocalizedHours(locale, preferences.availableMinutes)}.
          </p>
          <p className="jr-honesty">
            {t(locale, "jrHonesty")}
            {result.dataQuality.usesDemoData ? ` · ${t(locale, "jrHonestyDemo")}` : ""}
          </p>
        </div>
        {preferences.destination === "petra" ? (
          <div className="jr-hero-photo" aria-hidden="true">
            <Image src="/images/petra-sandstone.png" alt="" fill priority sizes="(max-width: 760px) 100vw, 320px" />
          </div>
        ) : null}
      </header>

      <JourneyRouteExplorer
        entry={{
          label: result.entryPoint?.label ?? null,
          startTime: result.startTime,
          waitMinutes: result.entryWaitMinutes,
          access: result.entryAccess,
        }}
        stops={result.stops}
        names={names}
        spatialView={spatialView}
        interpretations={interpretations}
        visitDurationConfidence={visitDurationConfidence}
      />

      <JourneyPreferencesSummary preferences={preferences} outcome={outcome} />

      {preferences.destination === "petra" ? <PetraEmergencyCard /> : null}

      <section className="jr-planning" id="jr-planning" aria-labelledby="jr-planning-heading">
        <details>
          <summary>
            <span id="jr-planning-heading">{t(locale, "jrPlanningDetails")}</span>
            <small>{t(locale, "jrPlanningSummary")}</small>
          </summary>
          <div className="jr-planning-body">
            <dl className="jr-vocabulary" aria-label={t(locale, "homeConfHeading")}>
              {vocabulary.map((item) => (
                <div key={item.label}><dt>{item.label}</dt><dd>{item.meaning}</dd></div>
              ))}
            </dl>
            <DataConfidenceNotice result={result} />
            {report ? (
              <div className="jr-report">
                <JourneyReportView report={report} />
              </div>
            ) : (
              <p className="jr-muted">{t(locale, "jrReportUnavailable")}</p>
            )}
          </div>
        </details>
      </section>
    </div>
  );
}
