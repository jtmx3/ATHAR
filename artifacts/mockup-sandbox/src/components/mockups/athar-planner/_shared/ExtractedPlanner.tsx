"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "./runtime";
import { ArrowRightIcon, CircleAlertIcon } from "lucide-react";
import { Button, StatusBadge } from "./runtime";
import { ChoiceCard } from "./choice-card";
import { FieldError, PlannerSection } from "./planner-section";
import { destinations } from "./model";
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
} from "./preferences";
import { PricingEligibilityQuestions } from "./runtime";
import { cn } from "@/lib/utils";
import {
  interestOptions,
  visitorCategories,
  type PricingEligibilityQuestionId,
} from "./model";

const CUSTOM_TIME = "custom";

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

const textInputClassName =
  "h-12 w-full rounded-md border border-input bg-background px-4 text-base text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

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

export function JourneyPlannerForm({ initial }: { initial: RawPreferences }) {
  const router = useRouter();
  const today = useLocalToday();

  const initialTime = initialTimeChoice(initial.availableMinutes);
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

  function changeVisitorCategory(value: string) {
    setVisitorCategory(value);
    setEligibilityAnswers({});
  }

  function answerEligibilityQuestion(questionId: PricingEligibilityQuestionId, answer: "yes" | "no") {
    setEligibilityAnswers((current) =>
      sanitizeEligibilityAnswers(destination, visitorCategory, { ...current, [questionId]: answer }),
    );
  }
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const raw: RawPreferences = {
    destination,
    visitorCategory,
    visitDate,
    startTime,
    availableMinutes:
      timeChoice === CUSTOM_TIME ? customHoursToMinutes(customHours) : timeChoice,
    interests,
    budgetJOD: budget,
    pricingEligibility: eligibilityAnswers,
  };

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
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    setIsNavigating(true);
    router.push(`/journey?${preferencesToSearchParams(validation.preferences)}`);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col">
      <PlannerSection index={1} eyebrow="Where" title="Destination">
        <fieldset
          aria-describedby={describedBy("destination")}
          className="flex flex-col gap-3"
        >
          <legend className="sr-only">Destination</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {destinations.map((item) => {
              const isAvailable = item.status === "pilot";
              return (
                <ChoiceCard
                  key={item.slug}
                  type="radio"
                  id={`destination-${item.slug}`}
                  name="destination"
                  value={item.slug}
                  checked={destination === item.slug}
                  disabled={!isAvailable}
                  aria-invalid={Boolean(errors.destination) || undefined}
                  onChange={() => setDestination(item.slug)}
                  label={item.name}
                  description={isAvailable ? "Available for planning" : undefined}
                  adornment={
                    isAvailable ? null : <StatusBadge status={item.status} />
                  }
                />
              );
            })}
          </div>
          <FieldError id="destination-error" message={errors.destination} />
        </fieldset>
      </PlannerSection>

      <PlannerSection
        index={2}
        eyebrow="Who"
        title="Visitor category"
        description="Official Petra entry prices differ by visitor category."
      >
        <fieldset
          aria-describedby={describedBy("visitorCategory")}
          className="flex flex-col gap-3"
        >
          <legend className="sr-only">Visitor category</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {visitorCategories.map((category) => (
              <ChoiceCard
                key={category.value}
                type="radio"
                id={`visitor-category-${category.value}`}
                name="visitorCategory"
                value={category.value}
                checked={visitorCategory === category.value}
                aria-invalid={Boolean(errors.visitorCategory) || undefined}
                onChange={() => changeVisitorCategory(category.value)}
                label={category.label}
                compact
              />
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
      </PlannerSection>

      <PlannerSection
        index={3}
        eyebrow="When"
        title="Date and available time"
        description="When you plan to visit, what time you start, and how long you can spend on site."
      >
        <div className="grid gap-5 sm:grid-cols-2 sm:max-w-xl">
          <div className="flex flex-col gap-2">
            <label htmlFor="visit-date" className="text-sm font-medium">
              Visit date
            </label>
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
              className={textInputClassName}
            />
            <FieldError id="visitDate-error" message={errors.visitDate} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="start-time" className="text-sm font-medium">
              Start time
            </label>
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
              className={textInputClassName}
            />
            <p id="start-time-hint" className="text-xs text-muted-foreground">
              Local time at the destination (Petra: Asia/Amman).
            </p>
            <FieldError id="startTime-error" message={errors.startTime} />
          </div>
        </div>

        <fieldset
          aria-describedby={describedBy("availableMinutes")}
          className="flex flex-col gap-3"
        >
          <legend className="mb-2 text-sm font-medium">Available time</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {availableTimePresets.map((minutes) => (
              <ChoiceCard
                key={minutes}
                type="radio"
                id={`available-time-${minutes}`}
                name="availableTime"
                value={String(minutes)}
                checked={timeChoice === String(minutes)}
                aria-invalid={Boolean(errors.availableMinutes) || undefined}
                onChange={() => setTimeChoice(String(minutes))}
                label={formatDuration(minutes)}
                compact
              />
            ))}
            <ChoiceCard
              type="radio"
              id="available-time-custom"
              name="availableTime"
              value={CUSTOM_TIME}
              checked={timeChoice === CUSTOM_TIME}
              aria-invalid={Boolean(errors.availableMinutes) || undefined}
              onChange={() => setTimeChoice(CUSTOM_TIME)}
              label="Custom"
              compact
            />
          </div>
          {timeChoice === CUSTOM_TIME ? (
            <div className="flex flex-col gap-2 pt-1">
              <label htmlFor="custom-hours" className="text-sm font-medium">
                Custom duration in hours
              </label>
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
                className={cn(textInputClassName, "sm:max-w-xs")}
              />
              <p id="custom-hours-hint" className="text-sm text-muted-foreground">
                {`Between ${formatDuration(AVAILABLE_MINUTES_MIN)} and ${formatDuration(AVAILABLE_MINUTES_MAX)}, in half-hour steps.`}
              </p>
            </div>
          ) : null}
          <FieldError id="availableMinutes-error" message={errors.availableMinutes} />
        </fieldset>
      </PlannerSection>

      <PlannerSection
        index={4}
        eyebrow="What interests you"
        title="Interests"
        description="Select everything that applies. Choose at least one."
      >
        <fieldset
          aria-describedby={describedBy("interests")}
          className="flex flex-col gap-3"
        >
          <legend className="sr-only">Interests</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {interestOptions.map((interest) => (
              <ChoiceCard
                key={interest.value}
                type="checkbox"
                id={`interest-${interest.value}`}
                name="interests"
                value={interest.value}
                checked={interests.includes(interest.value)}
                aria-invalid={Boolean(errors.interests) || undefined}
                onChange={(event) =>
                  toggleInterest(interest.value, event.target.checked)
                }
                label={interest.label}
                compact
              />
            ))}
          </div>
          <FieldError id="interests-error" message={errors.interests} />
        </fieldset>
      </PlannerSection>

      <PlannerSection
        index={5}
        eyebrow="Your budget"
        title="Budget"
        description="The total you plan to spend on your visit, in Jordanian Dinar."
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="budget" className="text-sm font-medium">
            Budget (JOD)
          </label>
          <div className="relative sm:max-w-xs">
            <input
              id="budget"
              name="budgetJOD"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              required
              placeholder="0"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              aria-invalid={Boolean(errors.budgetJOD) || undefined}
              aria-describedby={describedBy("budgetJOD")}
              className={cn(textInputClassName, "pr-16 tabular-nums")}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium tracking-wider text-muted-foreground"
            >
              JOD
            </span>
          </div>
          <FieldError id="budgetJOD-error" message={errors.budgetJOD} />
        </div>
      </PlannerSection>

      <div className="flex flex-col gap-5 rounded-md border border-border bg-card p-6 sm:p-8">
        {errorCount > 0 ? (
          <p
            role="alert"
            className="flex items-start gap-2 text-sm font-medium text-destructive"
          >
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {errorCount === 1
              ? "One field needs your attention before continuing."
              : `${errorCount} fields need your attention before continuing.`}
          </p>
        ) : null}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            ATHAR will later use these inputs to evaluate feasibility and construct
            your journey. No journey is generated in the current version.
          </p>
          <Button type="submit" size="lg" disabled={isNavigating} className="shrink-0">
            {isNavigating ? "Saving preferences…" : "Build My Journey"}
            <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </form>
  );
}
