"use client";

import { JourneyEntryAccess } from "./journey-entry-access";
import { ClockIcon, FootprintsIcon, MapPinIcon, TicketIcon } from "lucide-react";
import { useCurrency } from "@/lib/currency/currency-context";
import { interestLabel } from "@/lib/journey/engine/scoring";
import { getLandmarkTicketInfo } from "@/lib/journey/ticket-pricing";
import type { JourneySpatialView } from "@/lib/journey/spatial/journey-spatial-view";
import type { JourneyStop } from "@/lib/journey/engine/types";
import type { StopInterpretation } from "@/lib/journey/interpretation";
import type { POIId } from "@/lib/journey/types";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedMinutes,
  getLocalizedInterest,
  getLocalizedPoiName,
  localizeOperatingAccess,
  localizeSelectionReason,
  t,
} from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";
import { formatClock, type POINameLookup } from "./format";
import { StopInterpretationSection } from "./stop-interpretation";

function WalkConnector({ stop, names }: { stop: JourneyStop; names: POINameLookup }) {
  const { locale } = useLocale();
  const via =
    stop.routeFromPrevious?.poiPath
      .slice(1, -1)
      .map((id) => getLocalizedPoiName(locale, id, names[id] ?? id))
      .filter((name): name is string => Boolean(name)) ?? [];
  return (
    <p className="flex items-start gap-2 py-3 text-sm text-muted-foreground">
      <FootprintsIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        {t(locale, "jrWalkPrefix")} {formatLocalizedMinutes(locale, stop.travelFromPreviousMinutes)}
        {via.length > 0 ? ` ${t(locale, "jrViaWord")} ${via.join(", ")}` : ""}
      </span>
    </p>
  );
}

export function JourneyTimeline({
  entry,
  stops,
  names,
  interpretations = {},
  selectedPoiId = null,
  locatableIds,
  onSelectStop,
  entryTicketJod = null,
}: {
  entry?: JourneySpatialView["entry"];
  stops: JourneyStop[];
  names: POINameLookup;
  interpretations?: Record<POIId, StopInterpretation>;
  selectedPoiId?: POIId | null;
  locatableIds?: Set<POIId>;
  onSelectStop?: (poiId: POIId) => void;
  entryTicketJod?: number | null;
}) {
  const { locale } = useLocale();
  const { currency } = useCurrency();

  return (
    <section aria-labelledby="journey-timeline-heading" className="flex flex-col gap-6">
      <h3 id="journey-timeline-heading" className="font-heading text-2xl font-semibold">
        {t(locale, "jrJourneyTimeline")}
      </h3>
      <JourneyEntryAccess entry={entry} />
      <ol className="flex flex-col">
        {stops.map((stop, index) => {
          const selected = stop.poiId === selectedPoiId;
          const name = getLocalizedPoiName(locale, stop.poiId, names[stop.poiId] ?? `Stop ${stop.order}`);
          const ticketInfo = getLandmarkTicketInfo({
            poiId: stop.poiId,
            entryTicketJod,
            locale,
            currency,
          });
          const matchedLabels = stop.matchedInterests.map((interest) =>
            getLocalizedInterest(locale, interest, interestLabel(interest)),
          );
          return (
            <li
              key={stop.poiId}
              id={`journey-stop-${stop.poiId}`}
              className="relative flex scroll-mt-24 gap-4 sm:gap-6"
            >
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full border border-primary bg-primary font-heading text-base font-semibold text-primary-foreground transition-shadow",
                    selected && "ring-4 ring-primary/30",
                  )}
                >
                  {stop.order}
                </span>
                {index < stops.length - 1 ? (
                  <span aria-hidden="true" className="w-px flex-1 bg-border" />
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col pb-2">
                <article
                  className={cn(
                    "flex flex-col gap-3 rounded-md border bg-card p-5 transition-colors",
                    selected ? "border-primary" : "border-border",
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h4 className="font-heading text-xl font-semibold text-foreground">{name}</h4>
                    <p dir="ltr" className="font-mono text-sm text-primary">
                      {formatClock(stop.visitStartTime)}
                      <span aria-hidden="true">{" – "}</span>
                      {formatClock(stop.departureTime)}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {localizeOperatingAccess(locale, stop.availability)}
                    {stop.waitBeforeVisitMinutes > 0
                      ? ` · ${t(locale, "jrArriveLabel")} ${formatClock(stop.arrivalTime)} · ${t(locale, "jrWaitForOpening")}: ${formatLocalizedMinutes(locale, stop.waitBeforeVisitMinutes)}`
                      : ""}
                  </p>
                  <p className="jr-timeline-ticket" data-free={!ticketInfo.requiresTicket || undefined}>
                    <TicketIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>{ticketInfo.badge}</span>
                  </p>
                  <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <ClockIcon aria-hidden="true" className="size-4" />
                      <dt className="sr-only">{t(locale, "jrVisitDuration")}</dt>
                      <dd>{t(locale, "jrVisitWord")} {formatLocalizedMinutes(locale, stop.visitMinutes)}</dd>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FootprintsIcon aria-hidden="true" className="size-4" />
                      <dt className="sr-only">{t(locale, "jrTravelFromPrev")}</dt>
                      <dd>
                        {formatLocalizedMinutes(locale, stop.travelFromPreviousMinutes)}{" "}
                        {t(locale, stop.order === 1 ? "jrFromEntrySuffix" : "jrFromPrevSuffix")}
                      </dd>
                    </div>
                  </dl>
                  <ul className="flex flex-wrap gap-2" aria-label={t(locale, "jrMatchesLabel")}>
                    {stop.matchedInterests.map((interest) => (
                      <li
                        key={interest}
                        className="rounded-sm border border-primary/30 bg-primary/5 px-2 py-0.5 text-xs font-medium text-primary"
                      >
                        {getLocalizedInterest(locale, interest, interestLabel(interest))}
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm leading-relaxed text-foreground/80">
                    {localizeSelectionReason(locale, matchedLabels, stop.selectionReason)}
                  </p>
                  <StopInterpretationSection interpretation={interpretations[stop.poiId]} />
                  {onSelectStop && locatableIds?.has(stop.poiId) ? (
                    <button
                      type="button"
                      onClick={() => onSelectStop(stop.poiId)}
                      aria-pressed={selected}
                      className="inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <MapPinIcon aria-hidden="true" className="size-4" />
                      {t(locale, "jrSelectStop")}
                    </button>
                  ) : null}
                </article>
                {index < stops.length - 1 ? (
                  <WalkConnector stop={stops[index + 1]} names={names} />
                ) : (
                  <div className="h-2" />
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
