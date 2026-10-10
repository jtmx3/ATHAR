// Sandbox-only input model. Options and question order copied from the existing
// planner and Petra mapping; no engine, price resolution or journey generation.
export type VisitorCategory = "jordanian" | "international";
export const visitorCategories: { value: VisitorCategory; label: string }[] = [
  { value: "jordanian", label: "Jordanian" },
  { value: "international", label: "International Visitor" },
];
export type InterestId = "history" | "photography" | "culture" | "architecture" | "adventure";
export const interestOptions: { value: InterestId; label: string }[] = [
  { value: "history", label: "History" }, { value: "photography", label: "Photography" },
  { value: "culture", label: "Culture" }, { value: "architecture", label: "Architecture" },
  { value: "adventure", label: "Adventure" },
];
export const pricingEligibilityQuestionIds = [
  "residentInJordan", "temporaryPassportHolder", "arabNationality", "staysOvernightInJordan",
] as const;
export type PricingEligibilityQuestionId = typeof pricingEligibilityQuestionIds[number];
export type PricingEligibilityAnswers = Partial<Record<PricingEligibilityQuestionId, "yes" | "no">>;
export type JourneyPreferences = {
  destination: string; visitorCategory: VisitorCategory; visitDate: string; startTime: string;
  availableMinutes: number; interests: InterestId[]; budgetJOD: number;
  pricingEligibility?: PricingEligibilityAnswers;
};
export const destinations = [
  { slug: "petra", name: "Petra", status: "pilot" },
  { slug: "jerash", name: "Jerash", status: "coming-soon" },
  { slug: "wadi-rum", name: "Wadi Rum", status: "coming-soon" },
];
export const getDestination = (slug: string) => destinations.find(d => d.slug === slug);
export const isClockTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export const findDestinationPricing = (slug: string) => ({ slug });
export function visibleEligibilityQuestions(category: string, answers: PricingEligibilityAnswers) {
  if (category !== "international") return [];
  const pending = pricingEligibilityQuestionIds.findIndex(id => !answers[id]);
  return pricingEligibilityQuestionIds.slice(0, pending === -1 ? undefined : pending + 1);
}
export function pruneEligibilityAnswers(
  _pricing: { slug: string }, category: string, answers: PricingEligibilityAnswers,
) {
  const result: PricingEligibilityAnswers = {};
  for (const id of visibleEligibilityQuestions(category, answers)) {
    if (answers[id]) result[id] = answers[id];
  }
  return result;
}
