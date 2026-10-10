import type { PricingEligibilityQuestionId } from "@/types/journey";

/**
 * Visitor-facing wording for each eligibility question. Which questions are
 * asked, and what each answer maps to, lives in destination pricing data; this
 * file only holds copy. Wording mirrors the official class it distinguishes.
 */
export type EligibilityQuestionCopy = {
  question: string;
  hint?: string;
  /** Short phrase for the journey summary, per answer. */
  summary: { yes: string; no: string };
};

export const eligibilityQuestionCopy: Record<PricingEligibilityQuestionId, EligibilityQuestionCopy> = {
  residentInJordan: {
    question: "Are you a resident of Jordan?",
    hint: "Non-Jordanians who live in Jordan are priced as residents.",
    summary: { yes: "Resident of Jordan", no: "Not a resident of Jordan" },
  },
  temporaryPassportHolder: {
    question: "Are you visiting on a temporary Jordanian passport?",
    summary: { yes: "Temporary Jordanian passport holder", no: "No temporary Jordanian passport" },
  },
  arabNationality: {
    question: "Are you a national of an Arab country?",
    summary: { yes: "Arab national", no: "Not an Arab national" },
  },
  staysOvernightInJordan: {
    question: "Will you stay at least one night in Jordan on this trip?",
    hint: "Only whether you stay overnight matters. No hotel details are needed.",
    summary: { yes: "Staying overnight in Jordan", no: "Not staying overnight in Jordan" },
  },
};
