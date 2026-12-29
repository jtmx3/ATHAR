"use client";

import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ExternalLinkIcon,
  PlusIcon,
  SparklesIcon,
  TicketIcon,
} from "lucide-react";
import {
  buildEventMapsUrl,
  isEventAvailableOnDate,
  PETRA_LANDMARK_EVENTS,
} from "@/lib/hospitality/petra-events";
import { formatJodPriceInCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { getLocalizedPoiName, t } from "@/lib/i18n/translations";

export function JourneyEventsSection({
  visitDate,
  selectedEventIds,
  onToggleEvent,
}: {
  visitDate: string;
  selectedEventIds: readonly string[];
  onToggleEvent: (eventId: string) => void;
}) {
  const { locale } = useLocale();
  const { currency } = useCurrency();

  return (
    <section
      className="jr-events-section"
      id="jr-events"
      aria-labelledby="jr-events-heading"
    >
      <div className="jr-section-heading">
        <div>
          <p className="jr-eyebrow">
            04 <i aria-hidden="true" /> {t(locale, "jrEventsEyebrow")}
          </p>
          <h2 id="jr-events-heading">{t(locale, "jrEventsHeading")}</h2>
          <p className="jr-section-desc">{t(locale, "jrEventsDesc")}</p>
        </div>
      </div>

      <div className="jr-events-grid">
        {PETRA_LANDMARK_EVENTS.map((event) => {
          const isAdded = selectedEventIds.includes(event.id);
          const availability = isEventAvailableOnDate(event, visitDate);
          const availabilityLabel =
            availability === "available"
              ? t(locale, "jrEventAvailableOnDate")
              : availability === "unavailable-day"
                ? t(locale, "jrEventUnavailableDay")
                : t(locale, "jrEventSeasonal");
          const linkedText =
            event.linkedPoiIds.length > 0
              ? event.linkedPoiIds
                  .map((id) => getLocalizedPoiName(locale, id, id))
                  .join(" · ")
              : t(locale, "jrEventRegionalVenue");

          return (
            <article
              key={event.id}
              className={`jr-event-card${isAdded ? " is-selected" : ""}`}
            >
              <div className="jr-event-badges">
                <span className="jr-event-opt">
                  <SparklesIcon aria-hidden="true" />
                  {t(locale, "jrOptionalBadge")}
                </span>
                <span className={`jr-event-status is-${availability}`}>
                  {availabilityLabel}
                </span>
              </div>

              <h3>{event.name[locale]}</h3>
              <p className="jr-event-summary">{event.summary[locale]}</p>

              <dl className="jr-event-meta">
                <div>
                  <dt>{t(locale, "jrEventLinkedStop")}</dt>
                  <dd>{linkedText}</dd>
                </div>
                <div>
                  <dt>
                    <CalendarIcon aria-hidden="true" />
                    {t(locale, "jrEventScheduleLabel")}
                  </dt>
                  <dd>{event.scheduleLabel[locale]}</dd>
                </div>
                {event.timeWindow ? (
                  <div>
                    <dt>
                      <ClockIcon aria-hidden="true" />
                      {t(locale, "jrEventTimeLabel")}
                    </dt>
                    <dd dir="ltr">{event.timeWindow}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>
                    <TicketIcon aria-hidden="true" />
                    {t(locale, "jrEventSeparateTicket")}
                  </dt>
                  <dd>
                    {event.priceJod !== null ? (
                      <strong className="jr-event-price-chip">
                        {t(locale, "jrEventPriceLabel")}: {formatJodPriceInCurrency(event.priceJod, currency, locale)}
                      </strong>
                    ) : null}
                    <span>{event.priceNote[locale]}</span>
                  </dd>
                </div>
              </dl>

              <div className="jr-event-footer">
                <button
                  type="button"
                  aria-pressed={isAdded}
                  onClick={() => onToggleEvent(event.id)}
                  className={`jr-action${isAdded ? " is-primary" : ""}`}
                >
                  {isAdded ? <CheckIcon aria-hidden="true" /> : <PlusIcon aria-hidden="true" />}
                  {t(locale, isAdded ? "jrEventAdded" : "jrEventAddOptional")}
                </button>
                <a
                  href={buildEventMapsUrl(event.googleMapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jr-action jr-action--maps"
                >
                  <ExternalLinkIcon aria-hidden="true" />
                  {t(locale, "openGoogleMaps")}
                </a>
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="jr-action jr-book-soon"
                >
                  <span>{t(locale, "jrBookNow")}</span>
                  <small>{t(locale, "jrComingSoon")}</small>
                </button>
              </div>
              <small className="jr-event-source">{t(locale, "jrSourcePrefix")} {event.source}</small>
            </article>
          );
        })}
      </div>
    </section>
  );
}
