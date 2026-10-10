import type {
  PricingEligibilityAnswers,
  PricingEligibilityQuestionId,
  VisitorCategory,
} from "@/types/journey";
import {
  lowestConfidence,
  type DestinationPricing,
  type EligibilityPrecedenceRule,
  type KnownConfidence,
  type PricedItem,
  type PricingEligibilityCategory,
  type PricingEligibilityId,
  type PricingRule,
  type VisitorEligibilityMapping,
} from "./types";

/*
 * Pricing-resolution boundary:
 *
 *   visitor-facing category + eligibility answers (planner)
 *     -> official eligibility class   (resolveEligibility)
 *     -> applicable pricing rule      (resolveItemPrice)
 *     -> known cost OR unresolved cost
 *
 * Nothing here guesses. Missing data is UNKNOWN; data that exists but cannot be
 * applied unambiguously to this visitor is insufficient information.
 */

export type EligibilityResolution =
  | { status: "resolved"; eligibilityId: PricingEligibilityId; confidence: KnownConfidence }
  | { status: "unmapped" }
  | { status: "incomplete"; pendingQuestionId: PricingEligibilityQuestionId }
  | { status: "ambiguous"; eligibilityIds: PricingEligibilityId[] };

export type PriceResolution =
  | {
      status: "known";
      amountJOD: number;
      confidence: KnownConfidence;
      ruleId: string;
      eligibilityId: PricingEligibilityId;
      ticketType: string;
    }
  | { status: "unknown"; reason: "no-pricing-data" | "no-rule-for-eligibility" }
  | {
      status: "insufficient-information";
      reason: "eligibility-not-determined" | "ambiguous-eligibility" | "ambiguous-ticket-type";
      candidateRuleIds: string[];
    };

type MatcherMapping = Extract<VisitorEligibilityMapping, { status: "matchers" }>;

const isAnswered = (answer: string | undefined): answer is "yes" | "no" =>
  answer === "yes" || answer === "no";

export type EligibilityQuestionFlow = {
  /** Questions to show, in order: every answered question plus the next pending one. */
  questions: PricingEligibilityQuestionId[];
  pending: PricingEligibilityQuestionId | null;
};

/**
 * Questions are revealed one at a time, and every question is asked: an early
 * "yes" never ends the flow, because a later answer can reveal another official
 * class that applies at the same time.
 */
function questionFlow(mapping: MatcherMapping, answers: PricingEligibilityAnswers): EligibilityQuestionFlow {
  const questions: PricingEligibilityQuestionId[] = [];
  for (const questionId of new Set(mapping.questions)) {
    questions.push(questionId);
    if (!isAnswered(answers[questionId])) return { questions, pending: questionId };
  }
  return { questions, pending: null };
}

/** Which eligibility questions apply to this visitor, given the answers so far. */
export function eligibilityQuestionFlow(
  pricing: DestinationPricing,
  visitorCategory: string,
  answers: PricingEligibilityAnswers,
): EligibilityQuestionFlow {
  const mapping = pricing.visitorCategoryMappings[visitorCategory as VisitorCategory];
  if (mapping?.status !== "matchers") return { questions: [], pending: null };
  return questionFlow(mapping, answers);
}

/**
 * Removes classes that a VERIFIED precedence rule explicitly ranks below another
 * matched class. Unverified precedence is ignored; nothing is ranked by order,
 * price, or convenience.
 */
function applyVerifiedPrecedence(
  matched: PricingEligibilityId[],
  precedence: EligibilityPrecedenceRule[],
): { remaining: PricingEligibilityId[]; applied: EligibilityPrecedenceRule[] } {
  const applied = precedence.filter(
    (rule) =>
      rule.provenance.confidence === "verified" &&
      matched.includes(rule.preferredId) &&
      rule.overIds.some((id) => matched.includes(id)),
  );
  const outranked = new Set(applied.flatMap((rule) => rule.overIds));
  return { remaining: matched.filter((id) => !outranked.has(id)), applied };
}

function resolveMatchers(
  mapping: MatcherMapping,
  defined: Map<PricingEligibilityId, PricingEligibilityCategory>,
  answers: PricingEligibilityAnswers,
): EligibilityResolution {
  const { pending } = questionFlow(mapping, answers);
  if (pending) return { status: "incomplete", pendingQuestionId: pending };

  const matchers = mapping.matchers.filter(
    (matcher) =>
      defined.has(matcher.eligibilityId) &&
      matcher.conditions.length > 0 &&
      matcher.conditions.every((condition) => answers[condition.questionId] === condition.answer),
  );
  const matched = [...new Set(matchers.map((matcher) => matcher.eligibilityId))].sort();
  const { remaining, applied } = applyVerifiedPrecedence(matched, mapping.precedence);

  if (remaining.length === 0) return { status: "unmapped" };
  if (remaining.length > 1) return { status: "ambiguous", eligibilityIds: remaining };

  const [eligibilityId] = remaining;
  const confidence = [
    ...matchers.filter((m) => m.eligibilityId === eligibilityId).map((m) => m.provenance.confidence),
    ...applied.map((rule) => rule.provenance.confidence),
  ].reduce(
    lowestConfidence,
    lowestConfidence(mapping.provenance.confidence, defined.get(eligibilityId)!.provenance.confidence),
  );
  return { status: "resolved", eligibilityId, confidence };
}

/**
 * Keeps only answers on the current question path. Answers for another visitor
 * category, or downstream of a changed answer, are dropped.
 */
export function pruneEligibilityAnswers(
  pricing: DestinationPricing,
  visitorCategory: string,
  answers: PricingEligibilityAnswers,
): PricingEligibilityAnswers {
  const pruned: PricingEligibilityAnswers = {};
  for (const questionId of eligibilityQuestionFlow(pricing, visitorCategory, answers).questions) {
    const answer = answers[questionId];
    if (answer === "yes" || answer === "no") pruned[questionId] = answer;
  }
  return pruned;
}

export function resolveEligibility(
  pricing: DestinationPricing,
  visitorCategory: VisitorCategory,
  answers: PricingEligibilityAnswers = {},
): EligibilityResolution {
  const mapping = pricing.visitorCategoryMappings[visitorCategory];
  if (!mapping || mapping.status === "unmapped") return { status: "unmapped" };

  const defined = new Map(pricing.eligibilityCategories.map((category) => [category.id, category]));

  if (mapping.status === "matchers") return resolveMatchers(mapping, defined, answers);

  const eligibilityIds = [...new Set(mapping.eligibilityIds)].filter((id) => defined.has(id)).sort();
  if (eligibilityIds.length === 0) return { status: "unmapped" };
  if (eligibilityIds.length > 1) return { status: "ambiguous", eligibilityIds };

  const category = defined.get(eligibilityIds[0])!;
  return {
    status: "resolved",
    eligibilityId: eligibilityIds[0],
    confidence: lowestConfidence(mapping.provenance.confidence, category.provenance.confidence),
  };
}

export type EntryPricePreview =
  | { status: "verified"; amountJOD: number; eligibilityLabel: string }
  | { status: "needs-information" }
  | { status: "ambiguous" }
  | { status: "hidden" };

/**
 * Planner-side preview of the destination entry price. Only a VERIFIED price from
 * one uniquely resolved rule is ever surfaced; anything else carries no amount.
 */
export function previewEntryPrice({
  pricing,
  visitorCategory,
  answers,
  visitDate,
  visitDays,
}: {
  pricing: DestinationPricing;
  visitorCategory: VisitorCategory;
  answers: PricingEligibilityAnswers;
  visitDate: string | null;
  visitDays: number;
}): EntryPricePreview {
  const eligibility = resolveEligibility(pricing, visitorCategory, answers);
  if (eligibility.status === "incomplete") return { status: "hidden" };
  if (eligibility.status === "ambiguous") return { status: "ambiguous" };
  if (!visitDate) return { status: "hidden" };
  const price = resolveItemPrice({
    pricing,
    item: { kind: "destination-entry" },
    eligibility,
    visitDate,
    visitDays,
  });
  if (price.status !== "known" || price.confidence !== "verified") {
    return { status: "needs-information" };
  }
  const label =
    pricing.eligibilityCategories.find((category) => category.id === price.eligibilityId)?.label ??
    "";
  return { status: "verified", amountJOD: price.amountJOD, eligibilityLabel: label };
}

export type PriceSource = { sourceName: string; sourceUrl: string };

/** Provenance of the VERIFIED pricing rules actually used, deduplicated by URL. */
export function verifiedPriceSources(
  pricing: DestinationPricing,
  ruleIds: readonly (string | null)[],
): PriceSource[] {
  const sources = new Map<string, PriceSource>();
  for (const ruleId of ruleIds) {
    if (!ruleId) continue;
    const provenance = findPricingRule(pricing, ruleId)?.provenance;
    if (provenance?.confidence !== "verified" || !provenance.sourceUrl) continue;
    sources.set(provenance.sourceUrl, {
      sourceName: provenance.sourceName,
      sourceUrl: provenance.sourceUrl,
    });
  }
  return [...sources.values()];
}

/** Visitor-facing label for the resolved entry-price class, or null when unresolved. */
export function eligibilityLabel(
  pricing: DestinationPricing,
  visitorCategory: VisitorCategory,
  answers: PricingEligibilityAnswers,
): string | null {
  const eligibility = resolveEligibility(pricing, visitorCategory, answers);
  if (eligibility.status !== "resolved") return null;
  return (
    pricing.eligibilityCategories.find((category) => category.id === eligibility.eligibilityId)
      ?.label ?? null
  );
}

function isSameItem(a: PricedItem, b: PricedItem): boolean {
  if (a.kind !== b.kind) return false;
  return a.kind === "destination-entry" || a.poiId === (b as typeof a).poiId;
}

export function ruleAppliesOn(rule: PricingRule, isoDate: string): boolean {
  return (!rule.validFrom || isoDate >= rule.validFrom) && (!rule.validTo || isoDate <= rule.validTo);
}

export function findPricingRule(pricing: DestinationPricing, ruleId: string): PricingRule | undefined {
  return pricing.rules.find((rule) => rule.id === ruleId);
}

const ruleIds = (rules: PricingRule[]) => rules.map((rule) => rule.id).sort();

/**
 * Resolves the one pricing rule that applies to an item for this visitor on this date.
 * `visitDays` is the number of visit days the plan explicitly covers; it only
 * narrows between rules that publish a ticket duration and is never inferred
 * from available time.
 */
export function resolveItemPrice({
  pricing,
  item,
  eligibility,
  visitDate,
  visitDays,
}: {
  pricing: DestinationPricing;
  item: PricedItem;
  eligibility: EligibilityResolution;
  visitDate: string;
  visitDays?: number;
}): PriceResolution {
  const rules = pricing.rules.filter(
    (rule) => isSameItem(rule.item, item) && ruleAppliesOn(rule, visitDate),
  );
  if (rules.length === 0) return { status: "unknown", reason: "no-pricing-data" };

  if (eligibility.status === "unmapped" || eligibility.status === "incomplete") {
    return {
      status: "insufficient-information",
      reason: "eligibility-not-determined",
      candidateRuleIds: ruleIds(rules),
    };
  }

  if (eligibility.status === "ambiguous") {
    const candidates = rules.filter((rule) => eligibility.eligibilityIds.includes(rule.eligibilityId));
    if (candidates.length === 0) return { status: "unknown", reason: "no-rule-for-eligibility" };
    return {
      status: "insufficient-information",
      reason: "ambiguous-eligibility",
      candidateRuleIds: ruleIds(candidates),
    };
  }

  let matching = rules.filter((rule) => rule.eligibilityId === eligibility.eligibilityId);
  if (matching.length === 0) return { status: "unknown", reason: "no-rule-for-eligibility" };
  if (matching.length > 1 && visitDays !== undefined) {
    const byDuration = matching.filter((rule) => rule.ticketDurationDays === visitDays);
    if (byDuration.length > 0) matching = byDuration;
  }
  if (matching.length > 1) {
    return {
      status: "insufficient-information",
      reason: "ambiguous-ticket-type",
      candidateRuleIds: ruleIds(matching),
    };
  }

  const [rule] = matching;
  return {
    status: "known",
    amountJOD: rule.amountJOD,
    confidence: lowestConfidence(rule.provenance.confidence, eligibility.confidence),
    ruleId: rule.id,
    eligibilityId: rule.eligibilityId,
    ticketType: rule.ticketType,
  };
}
