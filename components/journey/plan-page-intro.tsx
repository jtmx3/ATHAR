"use client";

import Link from "next/link";
import { CompassIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

const SAMPLE_JOURNEY_HREF =
  "/journey?destination=petra&visitorCategory=international&date=2026-12-30&startTime=08%3A00&availableMinutes=480&interests=history%2Cculture%2Carchitecture&budgetJOD=200";

export function PlanPageIntro() {
  const { locale } = useLocale();
  return (
    <section className="plan-intro" aria-labelledby="plan-title">
      <div>
        <p className="plan-kicker">{t(locale, "planKicker")}</p>
        <h1 id="plan-title">
          {t(locale, "planTitleA")}
          <br />
          <em>{t(locale, "planTitleB")}</em>
        </h1>
      </div>
      <div className="plan-intro-side">
        <p>{t(locale, "planIntroBody")}</p>
        <p className="plan-photo-note">
          <span aria-hidden="true" />
          {t(locale, "planIntroNote")}
        </p>
        <Link
          href={SAMPLE_JOURNEY_HREF}
          className="mt-3 inline-flex w-fit items-center gap-1.5 border-b border-primary/40 pb-0.5 text-xs font-semibold text-primary transition-colors hover:border-primary"
        >
          <CompassIcon className="size-3.5" aria-hidden="true" />
          {t(locale, "jrTrySampleCta")}
        </Link>
      </div>
    </section>
  );
}
