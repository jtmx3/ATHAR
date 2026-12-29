"use client";

import Link from "next/link";
import { CompassIcon, RouteIcon, TriangleAlertIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

const SAMPLE_JOURNEY_HREF =
  "/journey?destination=petra&visitorCategory=international&date=2026-12-30&startTime=08%3A00&availableMinutes=480&interests=history%2Cculture%2Carchitecture&budgetJOD=200";

type JourneyEmptyStateProps =
  | { variant: "missing" }
  | { variant: "invalid"; issues: string[] };

export function JourneyEmptyState(props: JourneyEmptyStateProps) {
  const { locale } = useLocale();
  const isInvalid = props.variant === "invalid";
  const Icon = isInvalid ? TriangleAlertIcon : RouteIcon;

  return (
    <div className="flex flex-col items-center gap-6 rounded-md border border-dashed border-border px-6 py-16 text-center sm:py-24">
      <span className="flex size-14 items-center justify-center rounded-full border border-primary/25 bg-primary/5 text-primary">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex max-w-md flex-col gap-3">
        <h2 className="font-heading text-3xl font-semibold">
          {t(locale, isInvalid ? "jrEmptyInvalidTitle" : "jrEmptyMissingTitle")}
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          {t(locale, isInvalid ? "jrEmptyInvalidDesc" : "jrEmptyMissingDesc")}
        </p>
      </div>
      {isInvalid && props.issues.length > 0 ? (
        <ul className="flex max-w-md flex-col gap-2 text-start text-sm text-muted-foreground">
          {props.issues.map((issue) => (
            <li key={issue} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive" />
              {issue}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/plan" className={cn(buttonVariants({ size: "lg" }))}>
          {t(locale, "jrGoPlanner")}
        </Link>
        <Link
          href={SAMPLE_JOURNEY_HREF}
          className={cn(buttonVariants({ size: "lg", variant: "outline" }), "gap-2")}
        >
          <CompassIcon className="size-4" aria-hidden="true" />
          {t(locale, "jrTrySampleCta")}
        </Link>
      </div>
    </div>
  );
}
