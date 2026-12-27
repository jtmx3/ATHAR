"use client";

import { ArrowRightIcon } from "lucide-react";
import { interestOptions } from "@/types/journey";
import { availableTimeOptions } from "@/components/home/home-preview";
import { useLocale } from "@/lib/i18n/locale-context";
import { formatLocalizedHours, getLocalizedInterest, t } from "@/lib/i18n/translations";

/**
 * Final call to action. A plain GET form that hands the chosen details to
 * /plan, which already reads these search parameters as its initial values.
 */
export function Distinction() {
  const { locale } = useLocale();

  return (
    <section aria-labelledby="visit-heading" className="home-visit" id="visit">
      <div className="home-visit-heading">
        <p className="home-kicker">
          {t(locale, "homeVisitKickerA")} <span aria-hidden="true">·</span> {t(locale, "homeVisitKickerB")}
        </p>
        <h2 id="visit-heading">{t(locale, "homeVisitHeading")}</h2>
        <p>{t(locale, "homeVisitBody")}</p>
      </div>
      <form action="/plan" method="get" className="home-inputs">
        <input type="hidden" name="destination" value="petra" />
        <div className="home-input">
          <label htmlFor="home-date">{t(locale, "homeInputDate")}</label>
          <input id="home-date" name="date" type="date" />
        </div>
        <div className="home-input">
          <label htmlFor="home-start">{t(locale, "homeInputStart")}</label>
          <input id="home-start" name="startTime" type="time" />
        </div>
        <div className="home-input">
          <label htmlFor="home-available">{t(locale, "homeInputAvailable")}</label>
          <select id="home-available" name="availableMinutes" defaultValue="">
            <option value="">{t(locale, "homeChoose")}</option>
            {availableTimeOptions.map((option) => (
              <option key={option.minutes} value={option.minutes}>
                {formatLocalizedHours(locale, option.minutes)}
              </option>
            ))}
          </select>
        </div>
        <div className="home-input">
          <label htmlFor="home-interest">{t(locale, "homeInputInterests")}</label>
          <select id="home-interest" name="interests" defaultValue="">
            <option value="">{t(locale, "homeChoose")}</option>
            {interestOptions.map((interest) => (
              <option key={interest.value} value={interest.value}>
                {getLocalizedInterest(locale, interest.value, interest.label)}
              </option>
            ))}
          </select>
        </div>
        <div className="home-input">
          <label htmlFor="home-budget">{t(locale, "homeInputBudget")}</label>
          <input
            id="home-budget"
            name="budgetJOD"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={t(locale, "homeBudgetPlaceholder")}
          />
        </div>
        <button type="submit" className="home-button-primary">
          {t(locale, "navCta")}
          <ArrowRightIcon className="icon-directional" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
