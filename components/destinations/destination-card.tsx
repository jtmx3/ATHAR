"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { useLocale } from "@/lib/i18n/locale-context";
import { getLocalizedDestinationName, getLocalizedDestinationSummary, t } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";
import { destinationHref } from "@/lib/destinations";
import type { Destination } from "@/types/destination";

export function DestinationCard({
  destination,
  index,
}: {
  destination: Destination;
  index: number;
}) {
  const { locale } = useLocale();
  const available = destination.status === "pilot";
  const headingId = `destination-${destination.slug}`;
  const name = getLocalizedDestinationName(locale, destination.slug, destination.name);
  const summary = getLocalizedDestinationSummary(locale, destination.slug, destination.summary);

  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        "group relative flex h-full flex-col justify-between gap-10 rounded-md border p-6 transition-colors sm:p-7",
        available
          ? "border-primary/25 bg-card shadow-sm hover:border-primary/50"
          : "border-dashed border-border bg-transparent",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span
          aria-hidden="true"
          className="font-heading text-sm text-muted-foreground tabular-nums"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <StatusBadge status={destination.status} />
      </div>

      <div className="flex flex-col gap-3">
        <h3
          id={headingId}
          className={cn(
            "font-heading text-3xl font-semibold sm:text-4xl",
            !available && "text-foreground/60",
          )}
        >
          {name}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {summary}
        </p>
        {available ? (
          <Link
            href={destinationHref(destination)}
            className="mt-2 inline-flex w-fit items-center gap-2 rounded-sm text-sm font-medium text-primary after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {t(locale, "explorePrefix")} {name}
            <ArrowRightIcon
              aria-hidden="true"
              className="icon-directional size-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground/80">
            {t(locale, "notYetAvailable")}
          </p>
        )}
      </div>
    </article>
  );
}
