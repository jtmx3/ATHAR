"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
  PlusIcon,
  StarIcon,
  UtensilsIcon,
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
  PETRA_RESTAURANTS,
} from "@/lib/hospitality/petra-hospitality";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

export function PetraRestaurantsView() {
  const { locale } = useLocale();
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [returnHref, setReturnHref] = useState<string>("/plan");

  useEffect(() => {
    const sync = () => {
      setSelectedRestaurantId(loadJourneyExtras().restaurantId);
      setReturnHref(loadLastJourneyHref() ?? "/plan");
    };
    const raf = window.requestAnimationFrame(sync);
    window.addEventListener(JOURNEY_EXTRAS_EVENT, sync);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener(JOURNEY_EXTRAS_EVENT, sync);
    };
  }, []);

  const toggleRestaurant = (restaurantId: string) => {
    const current = loadJourneyExtras();
    const nextId = current.restaurantId === restaurantId ? null : restaurantId;
    saveJourneyExtras({ ...current, restaurantId: nextId });
    setSelectedRestaurantId(nextId);
  };

  const selectedRestaurant = useMemo(
    () =>
      selectedRestaurantId
        ? PETRA_RESTAURANTS.find((r) => r.id === selectedRestaurantId) ?? null
        : null,
    [selectedRestaurantId],
  );

  return (
    <>
      <PageIntro
        eyebrow={t(locale, "restaurantsEyebrow")}
        title={t(locale, "restaurantsTitle")}
        description={t(locale, "restaurantsDesc")}
      >
        <Link
          href="/hotels"
          className="inline-flex w-fit items-center gap-2 border-b border-primary/40 pb-1 text-sm font-medium text-primary transition-colors hover:border-primary"
        >
          {t(locale, "restaurantsCrossLinkHotels")}
          <ArrowRightIcon className="icon-directional size-4" aria-hidden="true" />
        </Link>
      </PageIntro>

      <section className="py-12 sm:py-16" aria-label={t(locale, "restaurantsTitle")}>
        <Container className="flex flex-col gap-8">
          {selectedRestaurant ? (
            <div
              role="status"
              className="flex flex-col gap-3 rounded-md border border-primary/40 bg-primary/8 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2.5 text-sm">
                <CheckIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  <span className="text-muted-foreground">{t(locale, "jrSelectedRestaurant")}:</span>{" "}
                  <strong className="font-semibold text-foreground">{selectedRestaurant.name[locale]}</strong>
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

          <div className="flex items-center justify-between gap-4 border-b border-border pb-6">
            <p className="text-sm text-muted-foreground">
              <strong className="font-semibold text-foreground tabular-nums">
                {PETRA_RESTAURANTS.length}
              </strong>{" "}
              {t(locale, "restaurantsCountLabel")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t(locale, "restaurantsSourceNote")}
            </p>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PETRA_RESTAURANTS.map((restaurant, index) => {
              const isSelected = restaurant.id === selectedRestaurantId;
              return (
              <li key={restaurant.id} className="h-full">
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
                        <span
                          aria-label={`${t(locale, "restaurantsRatingLabel")}: ${restaurant.rating.toFixed(1)} / 5`}
                          className="inline-flex items-center gap-1 rounded-sm border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary tabular-nums"
                        >
                          <StarIcon
                            className="size-3.5 fill-primary text-primary"
                            aria-hidden="true"
                          />
                          <span dir="ltr">{restaurant.rating.toFixed(1)} / 5</span>
                        </span>
                        <small className="text-[0.68rem] text-muted-foreground">
                          {restaurant.ratingSource}
                        </small>
                      </div>
                    </div>

                    <h2 className="font-heading text-2xl leading-snug font-semibold text-foreground">
                      {restaurant.name[locale]}
                    </h2>

                    <div className="flex items-start gap-2.5 border-t border-border/80 pt-4 text-sm">
                      <UtensilsIcon
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
                          {t(locale, "restaurantsCuisineLabel")}
                        </span>
                        <p className="leading-relaxed text-foreground/90">
                          {restaurant.cuisine[locale]}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleRestaurant(restaurant.id)}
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
                      href={buildHospitalityMapsUrl(restaurant.googleMapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-sm border border-primary/35 bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                      {t(locale, "openGoogleMaps")}
                    </a>
                  </div>
                </article>
              </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
}
