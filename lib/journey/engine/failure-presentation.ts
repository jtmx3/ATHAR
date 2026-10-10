import { interestOptions } from "@/types/journey";
import type { JourneyFailure, JourneyFailureAction, JourneyFailureReason } from "./types";

export type FailurePresentation = { heading: string; explanation: string; evidence: { label: string; value: string }[] };
const actionCopy: Record<JourneyFailureAction, string> = {
  START_EARLIER: "Try an earlier start time",
  INCREASE_AVAILABLE_TIME: "Allow more time for your visit",
  INCREASE_BUDGET: "Try increasing your available budget",
  REVIEW_PREFERENCES: "Review your visit preferences",
};
const fieldCopy: Record<string, string> = {
  destination: "Destination", visitorCategory: "Visitor category", visitDate: "Visit date",
  startTime: "Start time", availableMinutes: "Available time", interests: "Interests",
  budgetJOD: "Budget", pricingEligibility: "Ticket eligibility",
};
const operationalCopy = { visitDuration: "Visit durations", operatingHours: "Visiting hours", routeTravelTime: "Access and walking times", entryAccess: "Route from Petra Visitor Center to the first stop" };

/** Copy consumes supplied semantic evidence only; it never repeats planning decisions. */
export function presentFailureReason(reason: JourneyFailureReason): FailurePresentation {
  switch (reason.code) {
    case "INVALID_PREFERENCES":
      return { heading: "We need a few valid visit details.", explanation: "Review the visit details that need correction before generating your journey again.", evidence: reason.evidence.fields.filter((field) => field in fieldCopy).map((field) => ({ label: "Review", value: fieldCopy[field] })) };
    case "NO_ELIGIBLE_LOCATIONS":
      return { heading: "ATHAR couldn't build a journey from the available visit data.", explanation: "The available planning information did not provide stops for this visit. Review your visit preferences and try again.", evidence: [] };
    case "NO_MATCHING_INTERESTS":
      return { heading: "No available stops matched your selected interests.", explanation: "The stops available to this planning attempt did not match your interests.", evidence: [{ label: "Selected interests", value: reason.evidence.selectedInterests.map((id) => interestOptions.find((option) => option.value === id)?.label).filter(Boolean).join(", ") }] };
    case "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA":
      return { heading: "Some planning information needs confirmation.", explanation: reason.evidence.fields.includes("entryAccess") ? "ATHAR could not confirm access from Petra Visitor Center to a matching first stop within these visit details. The route or its timing needs confirmation." : "ATHAR does not yet have enough verified information to confirm a journey with these visit details.", evidence: [{ label: "Information needing review", value: reason.evidence.fields.map((field) => operationalCopy[field]).join(", ") }] };
    case "OUTSIDE_VERIFIED_OPENING_HOURS": {
      const windows = [...new Set(reason.evidence.windows.map((window) => window.closed ? "Closed on this visit date" : window.opens !== null && window.closes !== null ? `${window.opens}–${window.closes}` : null).filter((value): value is string => value !== null))];
      return { heading: "Your visit doesn't fit the verified visiting hours.", explanation: "The matching stops checked by ATHAR could not fit this start time and visit duration within their verified visiting windows.", evidence: [{ label: "Selected start", value: reason.evidence.selectedStartTime }, ...windows.map((value) => ({ label: "Verified visiting window", value }))] };
    }
    case "INSUFFICIENT_AVAILABLE_TIME": {
      const verified = reason.evidence.requirements.every((requirement) => requirement.confidence === "verified");
      return { heading: "There isn't enough available time to fit a valid stop.", explanation: `The shortest single-stop visit checked by ATHAR needs more time, including entry access and any wait for opening.${verified ? "" : " This requirement uses planning estimates or information that has not been verified."}`, evidence: [{ label: "Available time", value: `${reason.evidence.availableMinutes} min` }, { label: "Minimum modeled requirement", value: `At least ${reason.evidence.minimumRequiredMinutes} min` }] };
    }
    case "VERIFIED_BUDGET_EXCEEDED":
      return { heading: "The verified required cost exceeds your budget.", explanation: "Verified costs alone exceed your budget for the matching stops checked by ATHAR. Unconfirmed costs are not included in this amount.", evidence: [{ label: "Budget", value: `${reason.evidence.visitorBudgetJOD} JOD` }, { label: "Verified required cost", value: `At least ${reason.evidence.minimumVerifiedRequiredCostJOD} JOD` }] };
    case "CURRENT_SELECTION_FAILED":
      return { heading: "ATHAR couldn't construct a journey from the current constraints.", explanation: "Try adjusting your visit details and generating the journey again.", evidence: [] };
  }
}

export function presentJourneyFailure(failure: JourneyFailure) {
  const seen = new Set([failure.primaryReason.code]);
  const additional = failure.reasons.filter((reason) => {
    if (seen.has(reason.code)) return false;
    seen.add(reason.code);
    return true;
  }).slice(0, 3).map(presentFailureReason);
  return { primary: presentFailureReason(failure.primaryReason), additional, actions: [...new Set(failure.suggestedActions)].map((action) => actionCopy[action]) };
}
