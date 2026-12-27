"use client";

import { CompassIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

export function ConfidenceSources() {
  const { locale } = useLocale();
  const labels = [
    t(locale, "confVerified"),
    t(locale, "confEstimated"),
    t(locale, "confDemo"),
    t(locale, "confUnknown"),
  ];

  return (
    <section aria-labelledby="confidence-heading" className="home-confidence">
      <CompassIcon className="home-confidence-mark" strokeWidth={1.15} aria-hidden="true" />
      <div className="home-confidence-main">
        <p className="home-kicker">{t(locale, "homeConfKicker")}</p>
        <h2 id="confidence-heading">{t(locale, "homeConfHeading")}</h2>
        <p>{t(locale, "homeConfBody")}</p>
        <ul className="home-confidence-labels" aria-label={t(locale, "homeConfHeading")}>
          {labels.map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
      </div>
      <div className="home-confidence-note">
        <p className="home-confidence-note-label">{t(locale, "homeConfReportLabel")}</p>
        <p>{t(locale, "homeConfReportBody")}</p>
      </div>
    </section>
  );
}
