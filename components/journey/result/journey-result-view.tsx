"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangleIcon } from "lucide-react";
import { formatJodPriceInCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { getDestination } from "@/lib/destinations";
import { PETRA_LANDMARK_EVENTS } from "@/lib/hospitality/petra-events";
import { resolveVisitorEntryTicketJod } from "@/lib/journey/ticket-pricing";
import {
  JOURNEY_EXTRAS_EVENT,
  loadCustomStopOrder,
  loadJourneyEvents,
  loadJourneyExtras,
  saveCustomStopOrder,
  saveJourneyEvents,
  saveJourneyExtras,
  saveLastJourneyHref,
} from "@/lib/hospitality/journey-extras-storage";
import { formatBudget } from "@/lib/journey-preferences";
import { buildCustomizedJourney } from "@/lib/journey/custom-journey";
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
  formatLocalizedVisitsCount,
  getLocalizedDestinationName,
  getLocalizedInterest,
  t,
} from "@/lib/i18n/translations";
import { interestOptions, type JourneyPreferences } from "@/types/journey";
import { JourneyPreferencesSummary, type JourneyOutcomeSummary } from "../journey-preferences-summary";
import type { POINameLookup } from "./format";
import { JourneyEventsSection } from "./journey-events-section";
import { JourneyFailureState } from "./journey-failure-state";
import { JourneyHospitalitySection } from "./journey-hospitality-section";
import { JourneyReportView } from "./journey-report-view";
import { JourneyRouteExplorer } from "./journey-route-explorer";
import { JourneyUtilityBar } from "./journey-utility-bar";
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
  const { currency } = useCurrency();
  const signature = `${preferences.destination}|${preferences.visitDate}|${preferences.startTime}|${preferences.availableMinutes}|${preferences.interests.join(",")}|${preferences.budgetJOD}|${preferences.visitorCategory}`;
  const [customPoiIds, setCustomPoiIds] = useState<POIId[] | null>(null);
  const [hotelId, setHotelId] = useState<string | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [eventIds, setEventIds] = useState<string[]>([]);

  useEffect(() => {
    saveLastJourneyHref(window.location.pathname + window.location.search);
    const sync = () => {
      const storedExtras = loadJourneyExtras();
      setHotelId(storedExtras.hotelId);
      setRestaurantId(storedExtras.restaurantId);
      setEventIds(loadJourneyEvents(signature));
      setCustomPoiIds(loadCustomStopOrder(signature));
    };
    const raf = window.requestAnimationFrame(sync);
    window.addEventListener(JOURNEY_EXTRAS_EVENT, sync);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(JOURNEY_EXTRAS_EVENT, sync);
    };
  }, [signature]);

  const handleSelectHotel = useCallback((nextHotelId: string | null) => {
    const current = loadJourneyExtras();
    saveJourneyExtras({ ...current, hotelId: nextHotelId });
    setHotelId(nextHotelId);
  }, []);
  const handleSelectRestaurant = useCallback((nextRestaurantId: string | null) => {
    const current = loadJourneyExtras();
    saveJourneyExtras({ ...current, restaurantId: nextRestaurantId });
    setRestaurantId(nextRestaurantId);
  }, []);
  const handleToggleEvent = useCallback(
    (eventId: string) =>
      setEventIds((prev) => {
        const exists = prev.includes(eventId);
        const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
        saveJourneyEvents(signature, next);
        return next;
      }),
    [signature],
  );

  const baseVisitDurationConfidence: Record<POIId, DataConfidence> = useMemo(
    () =>
      Object.fromEntries(
        (report?.selection.stops ?? []).map((stop) => [stop.poiId, stop.confidence.visitDuration.confidence]),
      ),
    [report],
  );

  const effective = useMemo(
    () =>
      buildCustomizedJourney({
        baseResult: result,
        preferences,
        orderedPoiIds: customPoiIds,
        baseSpatialView: spatialView,
        baseInterpretations: interpretations,
        baseVisitDurationConfidence,
      }),
    [result, preferences, customPoiIds, spatialView, interpretations, baseVisitDurationConfidence],
  );

  const updateCustomOrder = useCallback(
    (nextIds: POIId[] | null) => {
      setCustomPoiIds(nextIds);
      saveCustomStopOrder(signature, nextIds);
    },
    [signature],
  );

  const handleSwapStop = useCallback(
    (index: number, newPoiId: POIId) => {
      const current = effective.result.stops.map((s) => s.poiId);
      if (index < 0 || index >= current.length || current[index] === newPoiId) return;
      const next = [...current];
      next[index] = newPoiId;
      updateCustomOrder(next);
    },
    [effective.result.stops, updateCustomOrder],
  );

  const handleRemoveStop = useCallback(
    (index: number) => {
      const current = effective.result.stops.map((s) => s.poiId);
      if (current.length <= 1 || index < 0 || index >= current.length) return;
      const next = current.filter((_, i) => i !== index);
      updateCustomOrder(next);
    },
    [effective.result.stops, updateCustomOrder],
  );

  const handleAddStop = useCallback(
    (poiId: POIId) => {
      const current = effective.result.stops.map((s) => s.poiId);
      if (current.includes(poiId)) return;
      updateCustomOrder([...current, poiId]);
    },
    [effective.result.stops, updateCustomOrder],
  );

  const handleMoveStop = useCallback(
    (index: number, direction: -1 | 1) => {
      const current = effective.result.stops.map((s) => s.poiId);
      const target = index + direction;
      if (target < 0 || target >= current.length) return;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      updateCustomOrder(next);
    },
    [effective.result.stops, updateCustomOrder],
  );

  const handleResetRoute = useCallback(() => {
    updateCustomOrder(null);
  }, [updateCustomOrder]);

  const entryTicket = useMemo(
    () =>
      resolveVisitorEntryTicketJod({
        destination: preferences.destination,
        visitorCategory: preferences.visitorCategory,
        answers: preferences.pricingEligibility ?? {},
        visitDate: preferences.visitDate,
      }),
    [preferences.destination, preferences.visitorCategory, preferences.pricingEligibility, preferences.visitDate],
  );
  const selectedPaidEventsJod = useMemo(
    () =>
      eventIds.reduce((sum, id) => {
        const ev = PETRA_LANDMARK_EVENTS.find((item) => item.id === id);
        return sum + (ev?.priceJod ?? 0);
      }, 0),
    [eventIds],
  );

  if (result.status !== "success") {
    return (
      <div className="jr-result">
        <h1 className="sr-only">{t(locale, "jrEyebrow")}</h1>
        <JourneyFailureState result={result} />
        <JourneyPreferencesSummary preferences={preferences} />
      </div>
    );
  }

  const activeResult = effective.result;
  const destinationRaw = getDestination(preferences.destination)?.name ?? preferences.destination;
  const destination = getLocalizedDestinationName(locale, preferences.destination, destinationRaw);
  const interests = preferences.interests.map((id) =>
    getLocalizedInterest(locale, id, interestOptions.find((option) => option.value === id)?.label ?? id),
  );
  const stopCount = activeResult.stops.length;
  const verifiedEntryJod = entryTicket.status === "verified" ? entryTicket.amountJOD : null;
  const hasInnerMonument = activeResult.stops.some((s) => s.poiId !== "petra-museum");
  const requiredTicketsJod =
    verifiedEntryJod !== null
      ? (hasInnerMonument ? verifiedEntryJod : 0) + selectedPaidEventsJod
      : null;
  const isBudgetBelowTickets =
    requiredTicketsJod !== null &&
    requiredTicketsJod > 0 &&
    preferences.budgetJOD < requiredTicketsJod;

  const outcome: JourneyOutcomeSummary = {
    stopCount,
    plannedMinutes: effective.isCustomized
      ? activeResult.totalJourneyMinutes
      : (report?.summary.plannedMinutes ?? activeResult.totalJourneyMinutes),
    remainingMinutes: effective.isCustomized
      ? Math.max(0, preferences.availableMinutes - activeResult.totalJourneyMinutes)
      : (report?.summary.unusedMinutes ?? null),
    verifiedCostJOD: report?.cost.hasVerifiedPriceRecords ? report.cost.verifiedTotalJOD : null,
    hasUnconfirmedCosts: report ? report.cost.hasUnknownCosts || report.cost.hasUnconfirmedCosts : true,
    isCustomized: effective.isCustomized,
    hotelId,
    restaurantId,
    eventIds,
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
          <p className="jr-eyebrow">
            {t(locale, "jrEyebrow")} <i aria-hidden="true" /> {t(locale, "jrRouteSuffix")} {destination}
            {effective.isCustomized ? (
              <span className="jr-custom-pill">{t(locale, "jrCustomRouteBadge")}</span>
            ) : null}
          </p>
          <h1 className="jr-title">{t(locale, "jrTitlePrefix")} {destination} <em>{t(locale, "jrTitleEm")}</em></h1>
          <p className="jr-subtitle">
            {formatLocalizedVisitsCount(locale, stopCount)} · {interests.join(", ")} —{" "}
            {formatLocalizedVisitDate(locale, preferences.visitDate)} · {t(locale, "fromPrefix")} <span dir="ltr">{preferences.startTime}</span> · {formatLocalizedHours(locale, preferences.availableMinutes)}.
          </p>
          <p className="jr-honesty">
            {t(locale, "jrHonesty")}
            {activeResult.dataQuality.usesDemoData ? ` · ${t(locale, "jrHonestyDemo")}` : ""}
          </p>
        </div>
        {preferences.destination === "petra" ? (
          <div className="jr-hero-photo" aria-hidden="true">
            <Image src="/images/petra-sandstone.png" alt="" fill priority sizes="(max-width: 760px) 100vw, 320px" />
          </div>
        ) : null}
      </header>

      <JourneyUtilityBar
        signature={signature}
        visitDate={preferences.visitDate}
        stopCount={stopCount}
        plannedMinutes={outcome.plannedMinutes}
        hotelId={hotelId}
        restaurantId={restaurantId}
        eventCount={eventIds.length}
        isCustomized={effective.isCustomized}
      />

      {isBudgetBelowTickets && requiredTicketsJod !== null ? (
        <div className="jr-budget-warn" role="alert">
          <AlertTriangleIcon aria-hidden="true" />
          <div>
            <strong>{t(locale, "budgetBelowTicketTitle")}</strong>
            <p>
              {t(locale, "budgetShortfallEntered")}:{" "}
              <strong dir={currency === "JOD" ? undefined : "ltr"}>
                {formatJodPriceInCurrency(preferences.budgetJOD, currency, locale)}
              </strong>
              {" · "}
              {t(locale, "budgetShortfallRequired")}:{" "}
              <strong dir={currency === "JOD" ? undefined : "ltr"}>
                {formatJodPriceInCurrency(requiredTicketsJod, currency, locale)}
              </strong>
              {" · "}
              {t(locale, "budgetShortfallDiff")}:{" "}
              <strong dir={currency === "JOD" ? undefined : "ltr"}>
                {formatJodPriceInCurrency(
                  Number((requiredTicketsJod - preferences.budgetJOD).toFixed(2)),
                  currency,
                  locale,
                )}
              </strong>
              {" — "}
              {t(locale, "budgetAdjustHint")}
            </p>
          </div>
        </div>
      ) : null}

      <JourneyRouteExplorer
        entry={{
          label: activeResult.entryPoint?.label ?? null,
          startTime: activeResult.startTime,
          waitMinutes: activeResult.entryWaitMinutes,
          access: activeResult.entryAccess,
        }}
        stops={activeResult.stops}
        names={names}
        spatialView={effective.spatialView}
        interpretations={effective.interpretations}
        visitDurationConfidence={effective.visitDurationConfidence}
        customization={
          preferences.destination === "petra"
            ? {
                isCustomized: effective.isCustomized,
                totalJourneyMinutes: activeResult.totalJourneyMinutes,
                availableMinutes: preferences.availableMinutes,
                exceedsAvailableTime: effective.exceedsAvailableTime,
                onSwapStop: handleSwapStop,
                onRemoveStop: handleRemoveStop,
                onAddStop: handleAddStop,
                onMoveStop: handleMoveStop,
                onResetRoute: handleResetRoute,
              }
            : undefined
        }
        visitDate={preferences.visitDate}
        selectedEventIds={eventIds}
        onToggleEvent={handleToggleEvent}
        entryTicketJod={verifiedEntryJod}
      />

      {preferences.destination === "petra" ? (
        <>
          <JourneyHospitalitySection
            hotelId={hotelId}
            restaurantId={restaurantId}
            onSelectHotel={handleSelectHotel}
            onSelectRestaurant={handleSelectRestaurant}
          />
          <JourneyEventsSection
            visitDate={preferences.visitDate}
            selectedEventIds={eventIds}
            onToggleEvent={handleToggleEvent}
          />
        </>
      ) : null}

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
            <DataConfidenceNotice result={activeResult} />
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
