"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertTriangleIcon, ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { BudgetCurrencyPicker } from "@/components/currency/budget-currency-picker";
import { formatJodPriceInCurrency, getCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { convertBudgetInputToJod, resolveVisitorEntryTicketJod } from "@/lib/journey/ticket-pricing";
import { destinations } from "@/lib/destinations";
import {
  AVAILABLE_MINUTES_MAX,
  AVAILABLE_MINUTES_MIN,
  availableTimePresets,
  formatDuration,
  preferencesToSearchParams,
  sanitizeEligibilityAnswers,
  toISODate,
  validatePreferences,
  type PreferenceField,
  type RawPreferences,
} from "@/lib/journey-preferences";
import { PricingEligibilityQuestions } from "@/components/journey/pricing-eligibility-questions";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedHours,
  getLocalizedDestinationName,
  getLocalizedInterest,
  getLocalizedVisitorCategory,
  t,
  type UIStringKey,
} from "@/lib/i18n/translations";
import {
  interestOptions,
  visitorCategories,
  type PricingEligibilityQuestionId,
} from "@/types/journey";

const CUSTOM_TIME = "custom";
const STEP_HEADING_ID = "plan-step-heading";

const fieldFocusTargets: Record<PreferenceField, string> = {
  destination: "destination-petra",
  visitorCategory: `visitor-category-${visitorCategories[0].value}`,
  visitDate: "visit-date",
  startTime: "start-time",
  availableMinutes: `available-time-${availableTimePresets[0]}`,
  interests: `interest-${interestOptions[0].value}`,
  budgetJOD: "budget",
  pricingEligibility: "pricing-eligibility",
};

const fieldOrder: PreferenceField[] = [
  "destination",
  "visitorCategory",
  "visitDate",
  "startTime",
  "availableMinutes",
  "interests",
  "budgetJOD",
];

type PlannerStep = {
  titleKey: UIStringKey;
  headingKey: UIStringKey;
  descKey: UIStringKey;
  fields: PreferenceField[];
};

const steps: PlannerStep[] = [
  {
    titleKey: "planStepDestTitle",
    headingKey: "planStepDestHeading",
    descKey: "planStepDestDesc",
    fields: ["destination"],
  },
  {
    titleKey: "planStepVisitorTitle",
    headingKey: "planStepVisitorHeading",
    descKey: "planStepVisitorDesc",
    fields: ["visitorCategory", "pricingEligibility"],
  },
  {
    titleKey: "planStepTimingTitle",
    headingKey: "planStepTimingHeading",
    descKey: "planStepTimingDesc",
    fields: ["visitDate", "startTime", "availableMinutes"],
  },
  {
    titleKey: "planStepInterestsTitle",
    headingKey: "planStepInterestsHeading",
    descKey: "planStepInterestsDesc",
    fields: ["interests"],
  },
  {
    titleKey: "planStepBudgetTitle",
    headingKey: "planStepBudgetHeading",
    descKey: "planStepBudgetDesc",
    fields: ["budgetJOD"],
  },
];

const LAST_STEP = steps.length - 1;

function stepForField(field: PreferenceField): number {
  const index = steps.findIndex((step) => step.fields.includes(field));
  return index === -1 ? 0 : index;
}

function stepNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function subscribeToNothing() {
  return () => {};
}

function useLocalToday(): string | null {
  return useSyncExternalStore(
    subscribeToNothing,
    () => toISODate(new Date()),
    () => null,
  );
}

function initialTimeChoice(minutes?: string): { choice: string; customHours: string } {
  if (!minutes) return { choice: "", customHours: "" };
  if (availableTimePresets.includes(Number(minutes))) {
    return { choice: minutes, customHours: "" };
  }
  const hours = Number(minutes) / 60;
  return {
    choice: CUSTOM_TIME,
    customHours: Number.isFinite(hours) && hours > 0 ? String(hours) : "",
  };
}

function customHoursToMinutes(hours: string): string {
  const trimmed = hours.trim();
  if (!trimmed) return "";
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0) return "invalid";
  return String(Math.round(value * 60));
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="plan-error">
      {message}
    </p>
  );
}

export function JourneyPlannerForm({ initial }: { initial: RawPreferences }) {
  const { locale } = useLocale();
  const { currency } = useCurrency();
  const router = useRouter();
  const today = useLocalToday();

  const initialTime = initialTimeChoice(initial.availableMinutes);
  const [step, setStep] = useState(0);
  const [destination, setDestination] = useState(initial.destination ?? "petra");
  const [visitorCategory, setVisitorCategory] = useState(initial.visitorCategory ?? "");
  const [visitDate, setVisitDate] = useState(initial.visitDate ?? "");
  const [startTime, setStartTime] = useState(initial.startTime ?? "");
  const [timeChoice, setTimeChoice] = useState(initialTime.choice);
  const [customHours, setCustomHours] = useState(initialTime.customHours);
  const [interests, setInterests] = useState<string[]>(initial.interests ?? []);
  const [budget, setBudget] = useState(initial.budgetJOD ?? "");
  const [eligibilityAnswers, setEligibilityAnswers] = useState(() =>
    sanitizeEligibilityAnswers(
      initial.destination ?? "petra",
      initial.visitorCategory ?? "",
      initial.pricingEligibility,
    ),
  );
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  // Focus is moved after the requested step has rendered.
  const pendingFocusId = useRef<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  useEffect(() => {
    if (focusRequest === 0 || !pendingFocusId.current) return;
    document.getElementById(pendingFocusId.current)?.focus();
    pendingFocusId.current = null;
  }, [focusRequest]);

  function goToStep(index: number, focusId: string = STEP_HEADING_ID) {
    setStep(Math.min(LAST_STEP, Math.max(0, index)));
    pendingFocusId.current = focusId;
    setFocusRequest((value) => value + 1);
  }

  function changeVisitorCategory(value: string) {
    setVisitorCategory(value);
    setEligibilityAnswers({});
  }

  function answerEligibilityQuestion(questionId: PricingEligibilityQuestionId, answer: "yes" | "no") {
    setEligibilityAnswers((current) =>
      sanitizeEligibilityAnswers(destination, visitorCategory, { ...current, [questionId]: answer }),
    );
  }

  const budgetJodStr = convertBudgetInputToJod(budget, currency);
  const raw: RawPreferences = {
    destination,
    visitorCategory,
    visitDate,
    startTime,
    availableMinutes:
      timeChoice === CUSTOM_TIME ? customHoursToMinutes(customHours) : timeChoice,
    interests,
    budgetJOD: budgetJodStr,
    pricingEligibility: eligibilityAnswers,
  };
  const resolvedEntryTicket = resolveVisitorEntryTicketJod({
    destination,
    visitorCategory,
    answers: eligibilityAnswers,
    visitDate,
  });
  const enteredBudgetJodNum = budgetJodStr.trim() ? Number(budgetJodStr) : NaN;
  const budgetBelowTicket =
    resolvedEntryTicket.status === "verified" &&
    Number.isFinite(enteredBudgetJodNum) &&
    enteredBudgetJodNum >= 0 &&
    enteredBudgetJodNum < resolvedEntryTicket.amountJOD;

  const validation = validatePreferences(raw, {
    today: today ?? toISODate(new Date()),
  });
  const errors = hasAttemptedSubmit && !validation.ok ? validation.errors : {};
  const errorCount = Object.keys(errors).length;

  function describedBy(field: PreferenceField, hintId?: string) {
    return [hintId, errors[field] ? `${field}-error` : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
  }

  function toggleInterest(value: string, checked: boolean) {
    setInterests((current) =>
      checked ? [...current, value] : current.filter((interest) => interest !== value),
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasAttemptedSubmit(true);

    if (!validation.ok) {
      const firstInvalid = fieldOrder.find((field) => validation.errors[field]);
      if (firstInvalid) {
        const targetId =
          firstInvalid === "availableMinutes" && timeChoice === CUSTOM_TIME
            ? "custom-hours"
            : fieldFocusTargets[firstInvalid];
        goToStep(stepForField(firstInvalid), targetId);
      }
      return;
    }

    setIsNavigating(true);
    router.push(`/journey?${preferencesToSearchParams(validation.preferences)}`);
  }

  const selectedDestination = destinations.find((item) => item.slug === destination);
  const durationSummary =
    timeChoice === CUSTOM_TIME
      ? customHours.trim()
        ? `${customHours.trim()} ${t(locale, "hoursUnit")}`
        : t(locale, "planCustom")
      : timeChoice
        ? formatLocalizedHours(locale, Number(timeChoice))
        : "";
  const timingSummary =
    [visitDate, startTime, durationSummary].filter(Boolean).join(" · ") ||
    t(locale, "planChooseTiming");
  const interestSummary = interests.length
    ? interestOptions
        .filter((item) => interests.includes(item.value))
        .map((item) => getLocalizedInterest(locale, item.value, item.label))
        .join(" · ")
    : t(locale, "planChooseInterests");
  const selectedVisitor = visitorCategories.find((item) => item.value === visitorCategory);
  const stepSummaries = [
    selectedDestination
      ? getLocalizedDestinationName(locale, selectedDestination.slug, selectedDestination.name)
      : t(locale, "planChooseDest"),
    selectedVisitor
      ? getLocalizedVisitorCategory(locale, selectedVisitor.value, selectedVisitor.label)
      : t(locale, "planChooseCat"),
    timingSummary,
    interestSummary,
    budget.trim()
      ? `${budget.trim()} ${getCurrency(currency).symbol[locale]}`
      : t(locale, "planEnterAmount"),
  ];

  const current = steps[step];

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="plan-workspace">
        <aside className="plan-steps" aria-label={t(locale, "planSeqHeading")}>
          <p className="plan-steps-heading">{t(locale, "planSeqHeading")}</p>
          <nav className="plan-step-list" aria-label={t(locale, "planSeqHeading")}>
            {steps.map((item, index) => {
              const hasError = item.fields.some((field) => errors[field]);
              return (
                <button
                  key={item.titleKey}
                  type="button"
                  className={cn(
                    "plan-step-link",
                    step === index && "is-current",
                    step > index && "is-complete",
                    hasError && "is-invalid",
                  )}
                  aria-current={step === index ? "step" : undefined}
                  onClick={() => goToStep(index)}
                >
                  <span className="plan-step-num">{stepNumber(index)}</span>
                  <span className="plan-step-label">
                    {t(locale, item.titleKey)}
                    <small>
                      {hasError ? t(locale, "planNeedsAttention") : stepSummaries[index]}
                    </small>
                  </span>
                </button>
              );
            })}
          </nav>
          <figure className="plan-aside-photo">
            <Image
              src="/images/petra-sandstone.png"
              alt="Petra sandstone landscape"
              fill
              sizes="220px"
            />
            <figcaption className="plan-photo-caption">{t(locale, "planPhotoCaption")}</figcaption>
          </figure>
        </aside>

        <section
          key={step}
          className="plan-step-content plan-animate"
          aria-labelledby={STEP_HEADING_ID}
        >
          <div className="plan-current-meta">
            <span>{`${stepNumber(step)} / ${stepNumber(LAST_STEP)}`}</span>
            <span>{t(locale, current.titleKey)}</span>
          </div>
          <h2 id={STEP_HEADING_ID} tabIndex={-1}>
            {t(locale, current.headingKey)}
          </h2>
          <p className="plan-step-description">{t(locale, current.descKey)}</p>

          {step === 0 ? (
            <fieldset
              className="plan-fieldset"
              aria-describedby={describedBy("destination")}
            >
              <legend className="plan-legend">{t(locale, "planStepDestTitle")}</legend>
              <div className="plan-choice-grid destination">
                {destinations.map((item) => {
                  const isAvailable = item.status === "pilot";
                  return (
                    <label
                      key={item.slug}
                      className={cn(
                        "plan-choice",
                        destination === item.slug && "selected",
                        !isAvailable && "disabled",
                        errors.destination && "invalid",
                      )}
                    >
                      <input
                        type="radio"
                        id={`destination-${item.slug}`}
                        name="destination"
                        value={item.slug}
                        checked={destination === item.slug}
                        disabled={!isAvailable}
                        aria-invalid={Boolean(errors.destination) || undefined}
                        onChange={() => setDestination(item.slug)}
                      />
                      <span className="plan-choice-copy">
                        {getLocalizedDestinationName(locale, item.slug, item.name)}
                        <small>{isAvailable ? t(locale, "planAvailForPlanning") : t(locale, "statusComingSoon")}</small>
                      </span>
                      {isAvailable ? null : <span className="plan-coming">{t(locale, "planUnavailable")}</span>}
                    </label>
                  );
                })}
              </div>
              <FieldError id="destination-error" message={errors.destination} />
            </fieldset>
          ) : null}

          {step === 1 ? (
            <>
              <fieldset
                className="plan-fieldset"
                aria-describedby={describedBy("visitorCategory")}
              >
                <legend className="plan-legend">{t(locale, "planVisitorLegend")}</legend>
                <div className="plan-choice-grid two">
                  {visitorCategories.map((category) => (
                    <label
                      key={category.value}
                      className={cn(
                        "plan-choice",
                        visitorCategory === category.value && "selected",
                        errors.visitorCategory && "invalid",
                      )}
                    >
                      <input
                        type="radio"
                        id={`visitor-category-${category.value}`}
                        name="visitorCategory"
                        value={category.value}
                        checked={visitorCategory === category.value}
                        aria-invalid={Boolean(errors.visitorCategory) || undefined}
                        onChange={() => changeVisitorCategory(category.value)}
                      />
                      <span className="plan-choice-copy">{getLocalizedVisitorCategory(locale, category.value, category.label)}</span>
                    </label>
                  ))}
                </div>
                <FieldError id="visitorCategory-error" message={errors.visitorCategory} />
              </fieldset>
              <PricingEligibilityQuestions
                destination={destination}
                visitorCategory={visitorCategory}
                answers={eligibilityAnswers}
                visitDate={validation.ok ? validation.preferences.visitDate : /^\d{4}-\d{2}-\d{2}$/.test(visitDate) ? visitDate : null}
                onAnswer={answerEligibilityQuestion}
              />
            </>
          ) : null}

          {step === 2 ? (
            <div className="plan-fields">
              <div className="plan-control-grid">
                <div className="plan-control">
                  <label htmlFor="visit-date">{t(locale, "homeInputDate")}</label>
                  <input
                    id="visit-date"
                    name="date"
                    type="date"
                    required
                    min={today ?? undefined}
                    value={visitDate}
                    onChange={(event) => setVisitDate(event.target.value)}
                    aria-invalid={Boolean(errors.visitDate) || undefined}
                    aria-describedby={describedBy("visitDate")}
                    className="plan-input"
                  />
                  <FieldError id="visitDate-error" message={errors.visitDate} />
                </div>
                <div className="plan-control">
                  <label htmlFor="start-time">{t(locale, "homeInputStart")}</label>
                  <input
                    id="start-time"
                    name="startTime"
                    type="time"
                    required
                    step={60}
                    value={startTime}
                    onChange={(event) => setStartTime(event.target.value)}
                    aria-invalid={Boolean(errors.startTime) || undefined}
                    aria-describedby={describedBy("startTime", "start-time-hint")}
                    className="plan-input"
                  />
                  <p id="start-time-hint" className="plan-hint">
                    {t(locale, "planStartHint")}
                  </p>
                  <FieldError id="startTime-error" message={errors.startTime} />
                </div>
              </div>

              <fieldset
                className="plan-fieldset"
                aria-describedby={describedBy("availableMinutes")}
              >
                <legend className="plan-legend">{t(locale, "homeInputAvailable")}</legend>
                <div className="plan-duration">
                  {availableTimePresets.map((minutes) => (
                    <label
                      key={minutes}
                      className={cn(
                        "plan-choice",
                        timeChoice === String(minutes) && "selected",
                        errors.availableMinutes && "invalid",
                      )}
                    >
                      <input
                        type="radio"
                        id={`available-time-${minutes}`}
                        name="availableTime"
                        value={String(minutes)}
                        checked={timeChoice === String(minutes)}
                        aria-invalid={Boolean(errors.availableMinutes) || undefined}
                        onChange={() => setTimeChoice(String(minutes))}
                      />
                      <span className="plan-choice-copy">{formatLocalizedHours(locale, minutes)}</span>
                    </label>
                  ))}
                  <label
                    className={cn(
                      "plan-choice",
                      timeChoice === CUSTOM_TIME && "selected",
                      errors.availableMinutes && "invalid",
                    )}
                  >
                    <input
                      type="radio"
                      id="available-time-custom"
                      name="availableTime"
                      value={CUSTOM_TIME}
                      checked={timeChoice === CUSTOM_TIME}
                      aria-invalid={Boolean(errors.availableMinutes) || undefined}
                      onChange={() => setTimeChoice(CUSTOM_TIME)}
                    />
                    <span className="plan-choice-copy">{t(locale, "planCustom")}</span>
                  </label>
                </div>
                {timeChoice === CUSTOM_TIME ? (
                  <div className="plan-time-inline">
                    <div className="plan-control plan-custom-control">
                      <label htmlFor="custom-hours">{t(locale, "planCustomHoursLabel")}</label>
                      <input
                        id="custom-hours"
                        type="number"
                        inputMode="decimal"
                        min={AVAILABLE_MINUTES_MIN / 60}
                        max={AVAILABLE_MINUTES_MAX / 60}
                        step={0.5}
                        placeholder="e.g. 5"
                        value={customHours}
                        onChange={(event) => setCustomHours(event.target.value)}
                        aria-invalid={Boolean(errors.availableMinutes) || undefined}
                        aria-describedby={describedBy("availableMinutes", "custom-hours-hint")}
                        className="plan-input"
                      />
                    </div>
                    <p id="custom-hours-hint" className="plan-hint">
                      {`${formatDuration(AVAILABLE_MINUTES_MIN)} – ${formatDuration(AVAILABLE_MINUTES_MAX)}`}
                    </p>
                  </div>
                ) : null}
                <FieldError id="availableMinutes-error" message={errors.availableMinutes} />
              </fieldset>
            </div>
          ) : null}

          {step === 3 ? (
            <fieldset
              className="plan-fieldset"
              aria-describedby={describedBy("interests")}
            >
              <legend className="plan-legend">{t(locale, "planSelectAllApply")}</legend>
              <div className="plan-check-grid">
                {interestOptions.map((interest) => (
                  <label
                    key={interest.value}
                    className={cn(
                      "plan-choice",
                      interests.includes(interest.value) && "selected",
                      errors.interests && "invalid",
                    )}
                  >
                    <input
                      type="checkbox"
                      id={`interest-${interest.value}`}
                      name="interests"
                      value={interest.value}
                      checked={interests.includes(interest.value)}
                      aria-invalid={Boolean(errors.interests) || undefined}
                      onChange={(event) => toggleInterest(interest.value, event.target.checked)}
                    />
                    <span className="plan-choice-copy">{getLocalizedInterest(locale, interest.value, interest.label)}</span>
                  </label>
                ))}
              </div>
              <FieldError id="interests-error" message={errors.interests} />
            </fieldset>
          ) : null}

          {step === 4 ? (
            <div className="plan-fields">
              <div className="plan-control plan-budget-control">
                <label htmlFor="budget">{t(locale, "homeInputBudget")}</label>
                <div className="plan-budget-box" data-invalid={Boolean(errors.budgetJOD) || undefined}>
                  <input
                    id="budget"
                    name="budgetAmount"
                    type="text"
                    inputMode="decimal"
                    required
                    placeholder={t(locale, "planEnterAmount")}
                    value={budget}
                    onChange={(event) => {
                      const next = event.target.value;
                      if (next === "" || /^\d*\.?\d*$/.test(next)) {
                        setBudget(next);
                      }
                    }}
                    aria-invalid={Boolean(errors.budgetJOD) || undefined}
                    aria-describedby={describedBy("budgetJOD")}
                    className="plan-input plan-budget-input"
                  />
                  <BudgetCurrencyPicker id="plan-budget-currency" />
                </div>
                {currency !== "JOD" && budget.trim() && Number.isFinite(enteredBudgetJodNum) ? (
                  <p className="plan-hint">
                    {t(locale, "budgetJodEquivalent")}:{" "}
                    <strong dir="ltr">{enteredBudgetJodNum.toFixed(2)} JOD</strong>
                  </p>
                ) : null}
                {resolvedEntryTicket.status === "verified" ? (
                  <p className="plan-hint">
                    {t(locale, "planVerifiedTicketPrefix")}{" "}
                    <strong dir={currency === "JOD" ? undefined : "ltr"}>
                      {formatJodPriceInCurrency(resolvedEntryTicket.amountJOD, currency, locale)}
                    </strong>
                  </p>
                ) : null}
                {budgetBelowTicket && resolvedEntryTicket.status === "verified" ? (
                  <div className="plan-notice plan-notice-warn" role="alert">
                    <AlertTriangleIcon aria-hidden="true" />
                    <div>
                      <strong>{t(locale, "budgetBelowTicketTitle")}</strong>
                      <p>
                        {t(locale, "budgetShortfallEntered")}:{" "}
                        <strong dir={currency === "JOD" ? undefined : "ltr"}>{formatJodPriceInCurrency(enteredBudgetJodNum, currency, locale)}</strong>
                        {" · "}
                        {t(locale, "budgetShortfallRequired")}:{" "}
                        <strong dir={currency === "JOD" ? undefined : "ltr"}>{formatJodPriceInCurrency(resolvedEntryTicket.amountJOD, currency, locale)}</strong>
                        {" · "}
                        {t(locale, "budgetShortfallDiff")}:{" "}
                        <strong dir={currency === "JOD" ? undefined : "ltr"}>
                          {formatJodPriceInCurrency(
                            Number((resolvedEntryTicket.amountJOD - enteredBudgetJodNum).toFixed(2)),
                            currency,
                            locale,
                          )}
                        </strong>
                      </p>
                    </div>
                  </div>
                ) : null}
                <FieldError id="budgetJOD-error" message={errors.budgetJOD} />
              </div>
            </div>
          ) : null}

          {errorCount > 0 ? (
            <p role="alert" className="plan-error-box">
              {errorCount === 1
                ? t(locale, "planOneError")
                : `${errorCount} ${t(locale, "planManyErrorsSuffix")}`}
            </p>
          ) : null}

          <div className="plan-step-actions">
            <button
              type="button"
              className="plan-back"
              disabled={step === 0}
              onClick={() => goToStep(step - 1)}
            >
              <ArrowLeftIcon className="icon-directional" aria-hidden="true" size={14} />
              {t(locale, "planBack")}
            </button>
            {step < LAST_STEP ? (
              <button
                key="continue"
                type="button"
                className="plan-button"
                onClick={() => goToStep(step + 1)}
              >
                {t(locale, "planContinue")}
                <ArrowRightIcon className="icon-directional" aria-hidden="true" />
              </button>
            ) : (
              <button
                key="submit"
                type="submit"
                className="plan-button"
                disabled={isNavigating}
              >
                {isNavigating ? t(locale, "planSaving") : t(locale, "planBuildJourney")}
                <ArrowRightIcon className="icon-directional" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      </div>
    </form>
  );
}
