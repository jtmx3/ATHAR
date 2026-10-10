import type { ClockTime } from "@/lib/time";
import type { DestinationId } from "@/types/destination";

/**
 * Official ticket-pricing category of a visitor.
 * Extend this union (and `visitorCategories`) when new official categories are supported.
 */
export type VisitorCategory = "jordanian" | "international";

export const visitorCategories: { value: VisitorCategory; label: string }[] = [
  { value: "jordanian", label: "Jordanian" },
  { value: "international", label: "International Visitor" },
];

/**
 * Categorical facts the planner may ask to determine an official pricing class.
 * Which questions apply, and in what order, is defined by destination pricing
 * data, never by the UI.
 */
export type PricingEligibilityQuestionId =
  | "residentInJordan"
  | "temporaryPassportHolder"
  | "arabNationality"
  | "staysOvernightInJordan";

export const pricingEligibilityQuestionIds: readonly PricingEligibilityQuestionId[] = [
  "residentInJordan",
  "temporaryPassportHolder",
  "arabNationality",
  "staysOvernightInJordan",
];

export type EligibilityAnswer = "yes" | "no";

export type PricingEligibilityAnswers = Partial<
  Record<PricingEligibilityQuestionId, EligibilityAnswer>
>;

/** Monetary amount in Jordanian Dinar (JOD). */
export type BudgetJOD = number;

/**
 * Stable machine-readable interest IDs.
 * Extend this union (and `interestOptions`) to support new interests.
 */
export type InterestId =
  | "history"
  | "photography"
  | "culture"
  | "architecture"
  | "adventure";

export const interestOptions: { value: InterestId; label: string }[] = [
  { value: "history", label: "History" },
  { value: "photography", label: "Photography" },
  { value: "culture", label: "Culture" },
  { value: "architecture", label: "Architecture" },
  { value: "adventure", label: "Adventure" },
];

/** Visitor-entered planning inputs consumed by the future Journey Engine. */
export type JourneyPreferences = {
  destination: DestinationId;
  visitorCategory: VisitorCategory;
  /** Local calendar date in YYYY-MM-DD format. */
  visitDate: string;
  /** Local time the visit begins, strict 24-hour "HH:mm". */
  startTime: ClockTime;
  availableMinutes: number;
  interests: InterestId[];
  budgetJOD: BudgetJOD;
  /**
   * Answers that narrow the visitor category to an official pricing class.
   * Only answers on the destination's current question path are kept.
   */
  pricingEligibility?: PricingEligibilityAnswers;
};
