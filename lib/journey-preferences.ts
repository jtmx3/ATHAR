import { getDestination } from "@/lib/destinations";
import { isClockTime } from "@/lib/time";
import { findDestinationPricing } from "@/lib/journey/data-access";
import { pruneEligibilityAnswers } from "@/lib/journey/pricing";
import {
  interestOptions,
  pricingEligibilityQuestionIds,
  visitorCategories,
  type InterestId,
  type JourneyPreferences,
  type PricingEligibilityAnswers,
  type PricingEligibilityQuestionId,
  type VisitorCategory,
} from "@/types/journey";

export const AVAILABLE_MINUTES_MIN = 30;
export const AVAILABLE_MINUTES_MAX = 12 * 60;
export const BUDGET_JOD_MAX = 100_000;

export const availableTimePresets: number[] = [120, 180, 240, 360, 480];

export type PreferenceField = keyof JourneyPreferences;
export type PreferenceErrors = Partial<Record<PreferenceField, string>>;

/** Unvalidated planner input, as it arrives from a form or a URL. */
export type RawPreferences = {
  destination?: string;
  visitorCategory?: string;
  visitDate?: string;
  startTime?: string;
  availableMinutes?: string;
  interests?: string[];
  budgetJOD?: string;
  pricingEligibility?: Partial<Record<PricingEligibilityQuestionId, string>>;
};

export type ValidationResult =
  | { ok: true; preferences: JourneyPreferences }
  | { ok: false; errors: PreferenceErrors };

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const NON_NEGATIVE_NUMBER_PATTERN = /^\d+(\.\d+)?$/;
const INTEGER_PATTERN = /^\d+$/;

/** Formats a Date as YYYY-MM-DD using its local calendar day. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isRealISODate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isVisitorCategory(value: string): value is VisitorCategory {
  return visitorCategories.some((category) => category.value === value);
}

function isInterestId(value: string): value is InterestId {
  return interestOptions.some((interest) => interest.value === value);
}

/**
 * Keeps only well-formed yes/no answers that lie on the current question path
 * for this destination and visitor category. Stale, downstream, or tampered
 * answers are dropped rather than rejected: an incomplete answer set is a valid
 * preference whose price is simply not yet resolvable.
 */
export function sanitizeEligibilityAnswers(
  destination: string,
  visitorCategory: string,
  raw: RawPreferences["pricingEligibility"],
): PricingEligibilityAnswers {
  const wellFormed: PricingEligibilityAnswers = {};
  for (const questionId of pricingEligibilityQuestionIds) {
    const value = raw?.[questionId]?.trim().toLowerCase();
    if (value === "yes" || value === "no") wellFormed[questionId] = value;
  }
  const destinationRecord = getDestination(destination);
  if (!destinationRecord || !isVisitorCategory(visitorCategory)) return {};
  return pruneEligibilityAnswers(
    findDestinationPricing(destinationRecord.slug),
    visitorCategory,
    wellFormed,
  );
}

/**
 * Validates raw planner input.
 * `today` is the earliest accepted visit date (YYYY-MM-DD).
 */
export function validatePreferences(
  raw: RawPreferences,
  { today }: { today: string },
): ValidationResult {
  const errors: PreferenceErrors = {};

  const destinationSlug = raw.destination?.trim() ?? "";
  const destination = getDestination(destinationSlug);
  if (!destinationSlug) {
    errors.destination = "Choose a destination.";
  } else if (!destination) {
    errors.destination = "This destination is not recognized.";
  } else if (destination.status !== "pilot") {
    errors.destination = `Journey planning is not available for ${destination.name} yet.`;
  }

  const visitorCategory = raw.visitorCategory?.trim() ?? "";
  if (!visitorCategory) {
    errors.visitorCategory = "Choose your visitor category.";
  } else if (!isVisitorCategory(visitorCategory)) {
    errors.visitorCategory = "This visitor category is not recognized.";
  }

  const visitDate = raw.visitDate?.trim() ?? "";
  if (!visitDate) {
    errors.visitDate = "Choose the date of your visit.";
  } else if (!isRealISODate(visitDate)) {
    errors.visitDate = "Enter a valid date.";
  } else if (visitDate < today) {
    errors.visitDate = "The visit date cannot be in the past.";
  }

  const startTime = raw.startTime?.trim() ?? "";
  if (!startTime) {
    errors.startTime = "Choose the time you plan to start your visit.";
  } else if (!isClockTime(startTime)) {
    errors.startTime = "Enter a valid 24-hour time, for example 09:00.";
  }

  const minutesInput = raw.availableMinutes?.trim() ?? "";
  const availableMinutes = Number(minutesInput);
  if (!minutesInput) {
    errors.availableMinutes = "Choose how much time you have available.";
  } else if (
    !INTEGER_PATTERN.test(minutesInput) ||
    availableMinutes < AVAILABLE_MINUTES_MIN ||
    availableMinutes > AVAILABLE_MINUTES_MAX
  ) {
    errors.availableMinutes = `Enter a duration between ${formatDuration(
      AVAILABLE_MINUTES_MIN,
    )} and ${formatDuration(AVAILABLE_MINUTES_MAX)}.`;
  }

  const interests = Array.from(
    new Set((raw.interests ?? []).map((interest) => interest.trim()).filter(Boolean)),
  );
  if (interests.length === 0) {
    errors.interests = "Select at least one interest.";
  } else if (!interests.every(isInterestId)) {
    errors.interests = "One or more selected interests are not recognized.";
  }

  const budgetInput = raw.budgetJOD?.trim() ?? "";
  const budgetJOD = Number(budgetInput);
  if (!budgetInput) {
    errors.budgetJOD = "Enter your budget in JOD.";
  } else if (budgetInput.startsWith("-")) {
    errors.budgetJOD = "Budget cannot be negative.";
  } else if (!NON_NEGATIVE_NUMBER_PATTERN.test(budgetInput)) {
    errors.budgetJOD = "Enter the budget as a number, for example 50.";
  } else if (budgetJOD > BUDGET_JOD_MAX) {
    errors.budgetJOD = `Enter a budget of ${BUDGET_JOD_MAX.toLocaleString("en-US")} JOD or less.`;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const pricingEligibility = sanitizeEligibilityAnswers(
    destinationSlug,
    visitorCategory,
    raw.pricingEligibility,
  );

  return {
    ok: true,
    preferences: {
      destination: destinationSlug,
      visitorCategory: visitorCategory as VisitorCategory,
      visitDate,
      startTime,
      availableMinutes,
      interests: interests as InterestId[],
      budgetJOD,
      ...(Object.keys(pricingEligibility).length > 0 ? { pricingEligibility } : {}),
    },
  };
}

/** Serializes preferences into readable, predictable URL search parameters. */
export function preferencesToSearchParams(
  preferences: JourneyPreferences,
): URLSearchParams {
  const params = new URLSearchParams({
    destination: preferences.destination,
    visitorCategory: preferences.visitorCategory,
    date: preferences.visitDate,
    startTime: preferences.startTime,
    availableMinutes: String(preferences.availableMinutes),
    interests: preferences.interests.join(","),
    budgetJOD: String(preferences.budgetJOD),
  });
  for (const questionId of pricingEligibilityQuestionIds) {
    const answer = preferences.pricingEligibility?.[questionId];
    if (answer) params.set(questionId, answer);
  }
  return params;
}

type SearchParamsRecord = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads raw (unvalidated) preferences from URL search parameters. */
export function searchParamsToRawPreferences(
  params: SearchParamsRecord,
): RawPreferences {
  const interests = firstValue(params.interests);
  const pricingEligibility: RawPreferences["pricingEligibility"] = {};
  for (const questionId of pricingEligibilityQuestionIds) {
    const value = firstValue(params[questionId]);
    if (value !== undefined) pricingEligibility[questionId] = value;
  }
  return {
    pricingEligibility,
    destination: firstValue(params.destination),
    visitorCategory: firstValue(params.visitorCategory),
    visitDate: firstValue(params.date),
    startTime: firstValue(params.startTime),
    availableMinutes: firstValue(params.availableMinutes),
    interests: interests ? interests.split(",") : [],
    budgetJOD: firstValue(params.budgetJOD),
  };
}

export function hasAnyPreferenceParam(params: SearchParamsRecord): boolean {
  return [
    "destination",
    "visitorCategory",
    "date",
    "startTime",
    "availableMinutes",
    "interests",
    "budgetJOD",
  ].some((key) => params[key] !== undefined);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const hourText = hours > 0 ? `${hours} ${hours === 1 ? "hour" : "hours"}` : "";
  const minuteText = remainder > 0 ? `${remainder} minutes` : "";
  return [hourText, minuteText].filter(Boolean).join(" ");
}

export function formatVisitDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatBudget(budgetJOD: number): string {
  return `${budgetJOD.toLocaleString("en-US", { maximumFractionDigits: 3 })} JOD`;
}
