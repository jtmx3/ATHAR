import type { PricingEligibilityAnswers, VisitorCategory } from "@/types/journey";
import { resolveEligibility, resolveItemPrice, type EligibilityResolution } from "../pricing";

/**
 * The planner plans exactly one visit date. This is a fact of the plan, not an
 * inference from available time; multi-day tickets are out of scope.
 */
export const PLANNED_VISIT_DAYS = 1;
import {
  isKnown,
  lowestConfidence,
  type DestinationPricing,
  type HeritagePOI,
  type KnownConfidence,
} from "../types";
import type { CostFeasibility, CostFeasibilityStatus, CostLine } from "./types";

function entryLine(
  pricing: DestinationPricing,
  eligibility: EligibilityResolution,
  visitDate: string,
): CostLine {
  const resolution = resolveItemPrice({
    pricing,
    item: { kind: "destination-entry" },
    eligibility,
    visitDate,
    visitDays: PLANNED_VISIT_DAYS,
  });
  return { item: "destination-entry", poiId: null, ...resolution };
}

function poiLine(
  poi: HeritagePOI,
  pricing: DestinationPricing,
  eligibility: EligibilityResolution,
  visitDate: string,
): CostLine | null {
  if (isKnown(poi.pricing) && poi.pricing.value.model === "included-in-destination-ticket") {
    return {
      item: "poi-ticket",
      poiId: poi.id,
      status: "known",
      amountJOD: 0,
      confidence: poi.pricing.provenance.confidence,
      ruleId: null,
      reason: "included-in-destination-ticket",
    };
  }
  const resolution = resolveItemPrice({
    pricing,
    item: { kind: "poi-ticket", poiId: poi.id },
    eligibility,
    visitDate,
    visitDays: PLANNED_VISIT_DAYS,
  });
  // A stop is not a monetary item merely because its ticket model is unknown.
  // Explicit separate-ticket models still retain unresolved real charges; existing
  // applicable POI rules are evaluated even without a separate model record.
  if (!isKnown(poi.pricing) && resolution.status === "unknown" && resolution.reason === "no-pricing-data") return null;
  return { item: "poi-ticket", poiId: poi.id, ...resolution };
}

/**
 * Planned admission and explicitly recorded stop-ticket costs only, not all trip expenses.
 * Optional services have no selected records in the current dataset and are not modeled.
 * Prices come only from the pricing module; UNKNOWN on an actual cost item is never
 * treated as 0. Affordability is claimed only when every line is known and
 * VERIFIED. VERIFIED costs over budget are a hard violation.
 */
export function resolveCost({
  pois,
  pricing,
  visitorCategory,
  pricingEligibility,
  visitDate,
  budgetJOD,
}: {
  pois: HeritagePOI[];
  pricing: DestinationPricing;
  visitorCategory: VisitorCategory;
  pricingEligibility?: PricingEligibilityAnswers;
  visitDate: string;
  budgetJOD: number;
}): CostFeasibility {
  const eligibility = resolveEligibility(pricing, visitorCategory, pricingEligibility ?? {});
  const lines: CostLine[] = [
    entryLine(pricing, eligibility, visitDate),
    ...pois.flatMap((poi) => {
      const line = poiLine(poi, pricing, eligibility, visitDate);
      return line ? [line] : [];
    }),
  ];

  let knownSubtotalJOD = 0;
  let verifiedSubtotalJOD = 0;
  let unknownLineCount = 0;
  let insufficientLineCount = 0;
  let confidence: KnownConfidence | null = null;

  for (const line of lines) {
    if (line.status === "known") {
      knownSubtotalJOD += line.amountJOD;
      if (line.confidence === "verified") verifiedSubtotalJOD += line.amountJOD;
      confidence = confidence ? lowestConfidence(confidence, line.confidence) : line.confidence;
    } else if (line.status === "insufficient-information") {
      insufficientLineCount += 1;
    } else {
      unknownLineCount += 1;
    }
  }

  const allKnown = unknownLineCount === 0 && insufficientLineCount === 0;
  const totalJOD = allKnown ? knownSubtotalJOD : null;

  let status: CostFeasibilityStatus;
  if (verifiedSubtotalJOD > budgetJOD) status = "verified-over-budget";
  else if (insufficientLineCount > 0) status = "insufficient-information";
  else if (allKnown && confidence === "verified" && knownSubtotalJOD <= budgetJOD) {
    status = "verified-within-budget";
  } else status = "unverified";

  return {
    status,
    currency: "JOD",
    budgetJOD,
    visitorCategory,
    eligibility,
    knownSubtotalJOD,
    verifiedSubtotalJOD,
    totalJOD,
    confidence,
    unknownLineCount,
    insufficientLineCount,
    lines,
  };
}
