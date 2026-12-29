"use client";

import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";
import { BudgetCurrencyPicker } from "@/components/currency/budget-currency-picker";
import { useCurrency } from "@/lib/currency/currency-context";
import { convertBudgetInputToJod } from "@/lib/journey/ticket-pricing";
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
  const { currency } = useCurrency();
  const [budgetAmount, setBudgetAmount] = useState("");
  const convertedBudgetJod = convertBudgetInputToJod(budgetAmount, currency);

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
        <input type="hidden" name="budgetJOD" value={convertedBudgetJod} />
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
        <div className="home-input home-input-budget">
          <label htmlFor="home-budget">{t(locale, "homeInputBudget")}</label>
          <div className="home-budget-box">
            <input
              id="home-budget"
              type="text"
              inputMode="decimal"
              value={budgetAmount}
              onChange={(event) => {
                const next = event.target.value;
                if (next === "" || /^\d*\.?\d*$/.test(next)) {
                  setBudgetAmount(next);
                }
              }}
              placeholder={t(locale, "homeBudgetPlaceholder")}
            />
            <BudgetCurrencyPicker id="home-budget-currency" compact />
          </div>
        </div>
        <button type="submit" className="home-button-primary">
          {t(locale, "navCta")}
          <ArrowRightIcon className="icon-directional" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
