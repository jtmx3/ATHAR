"use client";

import { useLocale } from "@/lib/i18n/locale-context";
import { PETRA_POI_I18N, t, type UIStringKey } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";

const STORY_STOPS: readonly { number: string; poiId: POIId; noteKey: UIStringKey }[] = [
  { number: "01", poiId: "petra-siq", noteKey: "homeStopNote1" },
  { number: "02", poiId: "petra-treasury", noteKey: "homeStopNote2" },
  { number: "03", poiId: "petra-high-place-of-sacrifice", noteKey: "homeStopNote3" },
];

export function JourneyStory() {
  const { locale } = useLocale();
  return (
    <section aria-labelledby="journey-story-heading" className="home-story" id="journey">
      <div className="home-story-intro">
        <p className="home-kicker">
          {t(locale, "homeYourPetraJourney")} <span aria-hidden="true">·</span> {t(locale, "homeStageExample")}
        </p>
        <h2 id="journey-story-heading">
          {t(locale, "homeStoryLine1")}
          <br />
          {t(locale, "homeStoryLine2")}
        </h2>
        <p>{t(locale, "homeStoryBody")}</p>
      </div>
      <ol className="home-stops">
        {STORY_STOPS.map((stop) => (
          <li key={stop.number} className="home-stop">
            <div className="home-stop-rule" aria-hidden="true">
              <span>{stop.number}</span>
              <i />
            </div>
            <p className="home-stop-kind">{t(locale, "homeExampleStop")}</p>
            <h3>{PETRA_POI_I18N[stop.poiId].name[locale]}</h3>
            <p>{t(locale, stop.noteKey)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
