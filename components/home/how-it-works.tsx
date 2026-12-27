"use client";

import { ArrowRightIcon, CompassIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { PETRA_POI_I18N, t } from "@/lib/i18n/translations";

/** Flow strip: your visit → ATHAR Journey Engine → your Petra journey. */
export function HowItWorks() {
  const { locale, dir } = useLocale();
  const visitInputLabels = [
    t(locale, "homeInputDate"),
    t(locale, "homeInputStart"),
    t(locale, "homeInputAvailable"),
    t(locale, "homeInputInterests"),
    t(locale, "homeInputBudget"),
  ];
  const shortStops = [
    PETRA_POI_I18N["petra-siq"].name[locale],
    PETRA_POI_I18N["petra-treasury"].name[locale],
    PETRA_POI_I18N["petra-high-place-of-sacrifice"].name[locale],
  ];
  const sep = dir === "rtl" ? " ← " : " → ";

  return (
    <section aria-labelledby="how-it-works-heading" className="home-flow">
      <h2 id="how-it-works-heading" className="sr-only">
        {t(locale, "homeHowHeading")}
      </h2>
      <div className="home-flow-side">
        <p className="home-flow-kicker">
          <span>01</span> {t(locale, "homeYourVisit")}
        </p>
        <ul className="home-flow-values" aria-label={t(locale, "homeYourVisit")}>
          {visitInputLabels.map((input) => (
            <li key={input}>{input}</li>
          ))}
        </ul>
      </div>
      <div className="home-flow-connector" aria-hidden="true">
        <span>{t(locale, "homeYourDetails")}</span>
        <i>
          <ArrowRightIcon />
        </i>
      </div>
      <div className="home-engine">
        <CompassIcon className="home-engine-mark" strokeWidth={1.1} aria-hidden="true" />
        <p className="home-engine-word">{locale === "ar" ? "أثر" : "ATHAR"}</p>
        <p className="home-engine-caption">{t(locale, "homeEngineCaption")}</p>
      </div>
      <div className="home-flow-connector" aria-hidden="true">
        <span>{t(locale, "homeBecomes")}</span>
        <i>
          <ArrowRightIcon />
        </i>
      </div>
      <div className="home-flow-side">
        <p className="home-flow-kicker">
          <span>02</span> {t(locale, "homeYourPetraJourney")} <small>{t(locale, "homeStageExample")}</small>
        </p>
        <p className="home-flow-route">
          {shortStops.map((name, i) => (
            <span key={`${i}-${name}`}>
              {i > 0 && <em aria-hidden="true">{sep}</em>}
              {name}
            </span>
          ))}
        </p>
        <p className="home-flow-disclaimer">
          {t(locale, "homeStageLegend")}
        </p>
      </div>
    </section>
  );
}
