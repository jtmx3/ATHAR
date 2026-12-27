"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { PETRA_POI_I18N, t } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";

const stopPositions = ["is-a", "is-b", "is-c"] as const;
const STAGE_STOP_IDS: readonly { number: string; poiId: POIId; fallback: string }[] = [
  { number: "01", poiId: "petra-siq", fallback: "Siq" },
  { number: "02", poiId: "petra-treasury", fallback: "Treasury" },
  { number: "03", poiId: "petra-high-place-of-sacrifice", fallback: "High Place of Sacrifice" },
];

export function Hero() {
  const { locale } = useLocale();
  const confidenceLabels = [
    t(locale, "confVerified"),
    t(locale, "confEstimated"),
    t(locale, "confDemo"),
    t(locale, "confUnknown"),
  ];

  return (
    <section aria-labelledby="hero-heading" className="home-hero">
      <div className="home-hero-copy">
        <p className="home-eyebrow home-reveal">
          {t(locale, "homeEyebrowPetra")} <span aria-hidden="true">·</span> {t(locale, "homeEyebrowPilot")}
        </p>
        <h1 id="hero-heading" className="home-reveal-late">
          {t(locale, "homeHeroLine1")}
          <br />
          <em>{t(locale, "homeHeroLine2")}</em>
          <br />
          {t(locale, "homeHeroLine3")}
        </h1>
        <p className="home-hero-lede">
          {t(locale, "homeHeroLede")}
        </p>
        <div className="home-actions">
          <Link href="/plan" className="home-button-primary">
            {t(locale, "navCta")}
            <ArrowRightIcon className="icon-directional" aria-hidden="true" />
          </Link>
          <Link href="/destinations/petra" className="home-button-text">
            {t(locale, "homeExplorePetra")}
            <ArrowRightIcon className="icon-directional" aria-hidden="true" />
          </Link>
        </div>
        <p className="home-hero-note">
          <span className="home-dot" aria-hidden="true" />
          <span className="sr-only">{t(locale, "homeConfHeading")}: </span>
          {confidenceLabels.join(" · ")}
        </p>
      </div>

      <figure className="home-stage">
        <Image
          src="/images/petra-sandstone.png"
          alt="Layered rose-coloured sandstone cliffs in warm afternoon light"
          fill
          priority
          sizes="(max-width: 720px) 100vw, 53vw"
          className="home-stage-image"
        />
        <div className="home-stage-shade" aria-hidden="true" />
        <p className="home-stage-caption" aria-hidden="true">
          <b>{t(locale, "homeStagePilot")}</b>
          {t(locale, "homeStageCanvas")} <span>·</span> {t(locale, "homeStageExample")}
        </p>
        <svg
          className="home-stage-route"
          viewBox="0 0 760 554"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M87 149 C179 155 197 215 286 233 C375 250 420 224 478 303 C530 373 538 403 663 433" />
          <circle className="halo" cx="87" cy="149" r="10" />
          <circle className="dot" cx="87" cy="149" r="4" />
          <circle className="halo" cx="286" cy="233" r="10" />
          <circle className="dot" cx="286" cy="233" r="4" />
          <circle className="halo" cx="663" cy="433" r="10" />
          <circle className="dot" cx="663" cy="433" r="4" />
        </svg>
        <ol className="home-stage-stops" dir="ltr" aria-label={t(locale, "homeStageExample")}>
          {STAGE_STOP_IDS.map((stop, i) => (
            <li key={stop.number} className={`home-stage-stop ${stopPositions[i]}`}>
              <span aria-hidden="true">{stop.number}</span>
              <b dir="auto">{PETRA_POI_I18N[stop.poiId]?.name[locale] ?? stop.fallback}</b>
              <small dir="auto">{t(locale, "homeExampleStop")}</small>
            </li>
          ))}
        </ol>
        <figcaption className="home-stage-legend">
          <span className="home-dot" aria-hidden="true" />
          {t(locale, "homeStageLegend")}
        </figcaption>
      </figure>
    </section>
  );
}
