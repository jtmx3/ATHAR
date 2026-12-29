"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PlusIcon,
  StarIcon,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { PageIntro } from "@/components/layout/page-intro";
import {
  JOURNEY_EXTRAS_EVENT,
  loadJourneyExtras,
  loadLastJourneyHref,
  saveJourneyExtras,
} from "@/lib/hospitality/journey-extras-storage";
import {
  buildHospitalityMapsUrl,
  type HotelSortMode,
  PETRA_HOTELS,
  sortPetraHotels,
} from "@/lib/hospitality/petra-hospitality";
import { formatUsdRangeInCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

export function PetraHotelsView() {
  const { locale } = useLocale();
  const { currency } = useCurrency();
  const [sortMode, setSortMode] = useState<HotelSortMode>("rating");
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null);
  const [returnHref, setReturnHref] = useState<string>("/plan");

  useEffect(() => {
    const sync = () => {
      setSelectedHotelId(loadJourneyExtras().hotelId);
      setReturnHref(loadLastJourneyHref() ?? "/plan");
    };
    const raf = window.requestAnimationFrame(sync);
    window.addEventListener(JOURNEY_EXTRAS_EVENT, sync);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(JOURNEY_EXTRAS_EVENT, sync);
    };
  }, []);

  const toggleHotel = (hotelId: string) => {
    const current = loadJourneyExtras();
    const nextHotelId = current.hotelId === hotelId ? null : hotelId;
    saveJourneyExtras({ ...current, hotelId: nextHotelId });
    setSelectedHotelId(nextHotelId);
  };

  const selectedHotel = useMemo(
    () => (selectedHotelId ? PETRA_HOTELS.find((h) => h.id === selectedHotelId) ?? null : null),
    [selectedHotelId],
  );

  const sortedHotels = useMemo(
    () => sortPetraHotels(PETRA_HOTELS, sortMode),
    [sortMode],
  );

  return (
    <>
      <PageIntro
        eyebrow={t(locale, "hotelsEyebrow")}
        title={t(locale, "hotelsTitle")}
        description={t(locale, "hotelsDesc")}
      >
        <Link
          href="/restaurants"
          className="inline-flex w-fit items-center gap-2 border-b border-primary/40 pb-1 text-sm font-medium text-primary transition-colors hover:border-primary"
        >
          {t(locale, "hotelsCrossLinkRestaurants")}
          <ArrowRightIcon className="icon-directional size-4" aria-hidden="true" />
        </Link>
      </PageIntro>

      <section className="py-12 sm:py-16" aria-label={t(locale, "hotelsTitle")}>
        <Container className="flex flex-col gap-8">
          {selectedHotel ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-md border border-primary/40 bg-primary/8 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2.5 text-sm">
                <CheckIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <span className="text-muted-foreground">{t(locale, "jrSelectedHotel")}:</span>{" "}
                  <strong className="font-semibold text-foreground">{selectedHotel.name[locale]}</strong>
                </span>
              </div>
              <Link
                href={returnHref}
                className="inline-flex w-fit items-center gap-1.5 rounded-sm bg-foreground px-3.5 py-2 text-xs font-semibold text-background transition-colors hover:bg-primary"
              >
                {t(locale, "returnToJourney")}
                <ArrowRightIcon className="icon-directional size-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : null}

          <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                {t(locale, "hotelsSortLabel")}
              </span>
              <div
                role="group"
                aria-label={t(locale, "hotelsSortLabel")}
                className="inline-flex items-center rounded-md border border-border bg-surface p-1"
              >
                <button
                  type="button"
                  aria-pressed={sortMode === "rating"}
                  onClick={() => setSortMode("rating")}
                  className={cn(
                    "cursor-pointer inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold transition-colors",
                    sortMode === "rating"
                      ? "bg-foreground text-background shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <StarIcon className="size-3.5" aria-hidden="true" />
                  {t(locale, "hotelsSortRating")}
                </button>
                <button
                  type="button"
                  aria-pressed={sortMode === "proximity"}
                  onClick={() => setSortMode("proximity")}
                  className={cn(
                    "cursor-pointer inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold transition-colors",
                    sortMode === "proximity"
                      ? "bg-foreground text-background shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <MapPinIcon className="size-3.5" aria-hidden="true" />
                  {t(locale, "hotelsSortProximity")}
                </button>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              <strong className="font-semibold text-foreground tabular-nums">
                {sortedHotels.length}
              </strong>{" "}
              {t(locale, "hotelsCountLabel")}
            </p>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedHotels.map((hotel, index) => {
              const isSelected = hotel.id === selectedHotelId;
              return (
              <li key={hotel.id} className="h-full">
                <article
                  className={cn(
                    "flex h-full flex-col justify-between gap-6 rounded-md border bg-card p-6 shadow-sm transition-colors sm:p-7",
                    isSelected
                      ? "border-primary ring-1 ring-primary/30"
                      : "border-primary/25 hover:border-primary/55",
                  )}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className="font-heading text-sm text-muted-foreground tabular-nums"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="flex flex-col items-end gap-0.5">
                        <span className="inline-flex items-center gap-1 rounded-sm border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary tabular-nums">
                          <StarIcon
                            className="size-3.5 fill-primary text-primary"
                            aria-hidden="true"
                          />
                          <span dir="ltr">{hotel.rating.toFixed(1)} / 10</span>
                        </span>
                        <small className="text-[0.68rem] text-muted-foreground">
                          {hotel.ratingSource}
                        </small>
                      </div>
                    </div>

                    <h2 className="font-heading text-2xl leading-snug font-semibold text-foreground">
                      {hotel.name[locale]}
                    </h2>

                    <dl className="flex flex-col gap-3 border-t border-border/80 pt-4 text-sm">
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-muted-foreground">
                          {t(locale, "hotelsPriceLabel")}
                        </dt>
                        <dd className="text-end">
                          <strong
                            dir="ltr"
                            className="inline-block font-semibold text-foreground tabular-nums"
                          >
                            {formatUsdRangeInCurrency(hotel.minPriceUsd, hotel.maxPriceUsd, currency, locale)}
                          </strong>
                          <span className="ms-1 text-xs text-muted-foreground">
                            {t(locale, "hotelsPerNight")}
                          </span>
                        </dd>
                      </div>
                      <div className="flex items-start justify-between gap-3 border-t border-border/50 pt-3">
                        <dt className="flex items-center gap-1.5 text-muted-foreground">
                          <MapPinIcon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                          <span>{t(locale, "hotelsFromPetraGate")}</span>
                        </dt>
                        <dd className="text-end text-xs font-medium text-foreground/90">
                          {hotel.distanceLabel[locale]}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-border/70 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleHotel(hotel.id)}
                        className={cn(
                          "cursor-pointer inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-foreground/25 bg-background text-foreground hover:border-primary hover:text-primary",
                        )}
                      >
                        {isSelected ? (
                          <CheckIcon className="size-3.5" aria-hidden="true" />
                        ) : (
                          <PlusIcon className="size-3.5" aria-hidden="true" />
                        )}
                        {t(locale, isSelected ? "selectedForJourney" : "selectForJourney")}
                      </button>
                      <a
                        href={buildHospitalityMapsUrl(hotel.googleMapsQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-sm border border-primary/35 bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                        {t(locale, "openGoogleMaps")}
                      </a>
                    </div>
                    <span className="text-[0.7rem] text-muted-foreground">
                      {hotel.priceSource}
                    </span>
                  </div>
                </article>
              </li>
              );
            })}
          </ul>

          <p className="border-t border-border pt-6 text-xs text-muted-foreground">
            {t(locale, "hotelsSourceNote")}
            {currency !== "USD" ? ` · ${t(locale, "currencyIndicativeNote")}` : ""}
          </p>
        </Container>
      </section>
    </>
  );
}
