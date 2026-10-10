import { validatePreferences, type PreferenceErrors } from "@/lib/journey-preferences";
import { clockTimeToMinutes } from "@/lib/time";
import type { JourneyPreferences } from "@/types/journey";
import {
  getEntryPolicy,
  getConnectionsByDestination,
  getDestinationPricing,
  getPOIsByDestination,
  getDestinationOperations,
} from "../data-access";
import { resolveOperatingDay } from "../operating-hours";
import { weakestConfidence, type HeritagePOI } from "../types";
import { explainJourneyFailure } from "./explain-failure";
import { resolveCost } from "./cost";
import { summarizeDataQuality } from "./data-quality";
import { applyHardConstraints, checkDataEligibility } from "./eligibility";
import { runHardGate } from "./hard-gate";
import { createConnectionRoutePlanner } from "./routing";
import { scheduleStops } from "./scheduling";
import { SCORING_RULE, rankCandidates, type RankedCandidate } from "./scoring";
import { SELECTION_RULE, selectStops } from "./selection";
import {
  JOURNEY_ENGINE_VERSION,
  type Exclusion,
  type JourneyDataset,
  type JourneyDiagnostics,
  type LegacyJourneyFailure,
  type JourneyResult,
  type JourneyResultFields,
  type JourneyStatus,
  type JourneyStop,
} from "./types";

/*
 * ATHAR Visitor Journey Engine V1 (deterministic, no generative AI).
 *
 *   JourneyPreferences
 *     -> 0. input validation (reuses the planner's validatePreferences)
 *     -> 1. load candidate POIs (data-access layer)
 *     -> 2. data eligibility      (eligibility.ts)
 *     -> 3. hard constraints      (eligibility.ts)
 *     -> 4. relevance scoring     (scoring.ts)
 *     -> 5+6. selection + routing (selection.ts, routing.ts)
 *     -> 7. scheduling on the clock from startTime, enforcing known windows (scheduling.ts)
 *        cost feasibility runs through the pricing boundary (cost.ts -> pricing.ts)
 *     -> 8. final hard gate       (hard-gate.ts)
 *     -> JourneyResult
 */

/**
 * Re-validates preferences with the planner's rules so tampered input can never
 * reach the engine. The visit-date "not in the past" rule is a page concern and
 * is intentionally not applied here, keeping the engine clock-independent.
 */
export function validateEngineInput(preferences: JourneyPreferences): PreferenceErrors | null {
  const result = validatePreferences(
    {
      destination: String(preferences?.destination ?? ""),
      visitorCategory: String(preferences?.visitorCategory ?? ""),
      visitDate: String(preferences?.visitDate ?? ""),
      startTime: String(preferences?.startTime ?? ""),
      availableMinutes: String(preferences?.availableMinutes ?? ""),
      interests: Array.isArray(preferences?.interests) ? preferences.interests.map(String) : [],
      budgetJOD: String(preferences?.budgetJOD ?? ""),
    },
    { today: "0000-01-01" },
  );
  return result.ok ? null : result.errors;
}

export async function loadJourneyDataset(destinationId: string): Promise<JourneyDataset> {
  const [pois, connections, pricing, operations] = await Promise.all([
    getPOIsByDestination(destinationId),
    getConnectionsByDestination(destinationId),
    getDestinationPricing(destinationId),
    getDestinationOperations(destinationId),
  ]);
  return { pois, connections, pricing, siteAccess: operations?.siteAccess, ...getEntryPolicy(destinationId) };
}

export async function generateJourney(preferences: JourneyPreferences): Promise<JourneyResult> {
  const dataset = await loadJourneyDataset(String(preferences?.destination ?? ""));
  return generateJourneyFromDataset(preferences, dataset);
}

/** Pure: identical preferences + dataset always produce an identical result. */
export function generateJourneyFromDataset(
  preferences: JourneyPreferences,
  dataset: JourneyDataset,
): JourneyResult {
  const exclusions: Exclusion[] = [];
  const diagnostics: JourneyDiagnostics = {
    candidateCount: 0,
    eligibleCount: 0,
    constraintPassedCount: 0,
    relevantCount: 0,
    selectedCount: 0,
    exclusions,
    unusableConnectionIds: [],
    scoringRule: SCORING_RULE,
    selectionRule: SELECTION_RULE,
  };
  const poisById = new Map(dataset.pois.map((poi) => [poi.id, poi]));
  const connections = [...(dataset.entryConnections ?? []), ...dataset.connections];
  const connectionsById = new Map(connections.map((c) => [c.id, c]));

  const startMinutes = clockTimeToMinutes(String(preferences?.startTime ?? "")) ?? 0;

  const entryDay = dataset.siteAccess ? resolveOperatingDay(dataset.siteAccess, preferences.visitDate) : null;
  const entryWaitMinutes = entryDay?.status === "open" ? Math.max(0, entryDay.opensMinutes - startMinutes) : 0;

  const costFor = (pois: HeritagePOI[]) =>
    resolveCost({
      pois,
      pricing: dataset.pricing,
      visitorCategory: preferences.visitorCategory,
      pricingEligibility: preferences.pricingEligibility,
      visitDate: preferences.visitDate,
      budgetJOD: preferences.budgetJOD,
    });

  let failureRanked: RankedCandidate[] = [];
  let failurePlanner: ReturnType<typeof createConnectionRoutePlanner> | undefined = undefined;

  let invalidFields: string[] = [];

  const build = (
    status: JourneyStatus,
    failure: LegacyJourneyFailure | null,
    stops: JourneyStop[] = [],
  ): JourneyResult => {
    const totalVisitMinutes = stops.reduce((sum, stop) => sum + stop.visitMinutes, 0);
    const totalTravelMinutes = stops.reduce((sum, stop) => sum + stop.travelFromPreviousMinutes, 0);
    const totalWaitMinutes = stops.reduce((sum, stop) => sum + stop.waitBeforeVisitMinutes, stops.length ? entryWaitMinutes : 0);
    const unverifiedStopIds = stops
      .filter(
        (stop) =>
          stop.availability.status !== "within-operating-window" ||
          (stop.availability.basis !== "site-and-poi" && stop.availability.basis !== "inherited-site") ||
          stop.availability.confidence !== "verified",
      )
      .map((stop) => stop.poiId);
    const siteOnlyStopIds = stops
      .filter(
        (stop) =>
          stop.availability.status === "within-operating-window" &&
          stop.availability.basis === "site-only" &&
          stop.availability.siteConfidence === "verified",
      )
      .map((stop) => stop.poiId);
    const cost = costFor(stops.flatMap((stop) => poisById.get(stop.poiId) ?? []));
    diagnostics.selectedCount = stops.length;
    const fields: JourneyResultFields = {
      engineVersion: JOURNEY_ENGINE_VERSION,
      destination: preferences?.destination,
      requestedPreferences: preferences,
      stops,
      entryPoint: dataset.entryPoint ?? null,
      entryWaitMinutes: stops.length ? entryWaitMinutes : 0,
      entryAccess: stops[0]?.routeFromPrevious ? (() => {
        const route = stops[0].routeFromPrevious!;
        const segments = route.connectionIds.flatMap(id => connectionsById.get(id) ?? []);
        return { route, transitPath: route.poiPath.map(id => ({ id, label: id === dataset.entryPoint?.id ? dataset.entryPoint.label : poisById.get(id)?.name ?? null })), segments, travelMinutes: route.minutes, travelTimeConfidence: weakestConfidence(segments.map(s => s.travelMinutes.provenance.confidence)), relationshipConfidence: weakestConfidence(segments.map(s => s.relationship.provenance.confidence)) };
      })() : null,
      startTime: preferences?.startTime,
      endTime: stops.length > 0 ? stops[stops.length - 1].departureTime : null,
      availableMinutes: preferences?.availableMinutes,
      totalVisitMinutes,
      totalTravelMinutes,
      totalWaitMinutes,
      totalJourneyMinutes: totalVisitMinutes + totalTravelMinutes + totalWaitMinutes,
      operational: {
        status: stops.length > 0 && unverifiedStopIds.length === 0 ? "verified" : "not-fully-verified",
        verifiedStopCount: stops.length - unverifiedStopIds.length,
        unverifiedStopIds,
        siteOnlyStopIds,
      },
      cost,
      diagnostics,
      dataQuality: summarizeDataQuality({ stops, poisById, connectionsById, cost }),
    };
    if (status === "success") return { ...fields, status, failure: null };
    if (!failure) throw new Error("Failed results require failure evidence");
    const explanation = explainJourneyFailure({ legacy: failure, invalidFields, preferences, dataset, diagnostics, ranked: failureRanked, planner: failurePlanner, costFor });
    const minimum = failure.code === "insufficient-time" && explanation.primaryReason.code === "INSUFFICIENT_AVAILABLE_TIME"
      ? { minimumRequiredMinutes: explanation.primaryReason.evidence.minimumRequiredMinutes } : {};
    return { ...fields, status, failure: { ...failure, ...minimum, ...explanation } };
  };

  // 0. Input validation
  const inputErrors = validateEngineInput(preferences);
  if (inputErrors) {
    invalidFields = Object.keys(inputErrors);
    return build("invalid-preferences", {
      code: "invalid-preferences",
      message: "The visit preferences are invalid, so no journey was calculated.",
      issues: Object.values(inputErrors),
    });
  }

  // 1. Candidates
  const candidates = dataset.pois.filter((poi) => poi.destinationId === preferences.destination);
  diagnostics.candidateCount = candidates.length;
  if (candidates.length === 0) {
    return build("insufficient-data", {
      code: "no-candidate-pois",
      message: "No heritage sites have been entered for this destination yet.",
      missingData: ["points of interest"],
    });
  }

  // 2. Data eligibility
  const eligibility = checkDataEligibility(candidates);
  exclusions.push(...eligibility.exclusions);
  diagnostics.eligibleCount = eligibility.eligible.length;
  if (eligibility.eligible.length === 0) {
    return build("insufficient-data", {
      code: "no-plannable-pois",
      message: "Visit durations are not yet available for any site, so a journey cannot be timed.",
      missingData: ["visit durations"],
    });
  }

  // 3. Hard constraints known per POI
  const constraints = applyHardConstraints(eligibility.eligible, preferences.visitDate, dataset.siteAccess);
  exclusions.push(...constraints.exclusions);
  diagnostics.constraintPassedCount = constraints.passed.length;
  if (constraints.passed.length === 0) {
    return build("no-feasible-journey", {
      code: "all-closed-on-visit-date",
      message: "Every site is listed as closed on the selected visit date.",
    });
  }

  // 4. Relevance scoring
  const scoring = rankCandidates(constraints.passed, preferences.interests);
  failureRanked = scoring.ranked;
  exclusions.push(...scoring.exclusions);
  diagnostics.relevantCount = scoring.ranked.length;
  if (scoring.ranked.length === 0) {
    return build("no-feasible-journey", {
      code: "no-matching-pois",
      message: "No available site matches the selected interests.",
    });
  }

  // 5 + 6. Selection with route sequencing
  const planner = createConnectionRoutePlanner(candidates, connections, dataset.entryPoint?.destinationId === preferences.destination && dataset.entryPoint.mode === "visitor-center-main-trail" ? dataset.entryPoint : undefined, entryWaitMinutes);
  failurePlanner = planner;
  diagnostics.unusableConnectionIds = planner.unusableConnectionIds;
  const selection = selectStops({
    ranked: scoring.ranked,
    availableMinutes: preferences.availableMinutes,
    startMinutes,
    planner,
    exceedsVerifiedBudget: (sequence: RankedCandidate[]) =>
      costFor(sequence.map((c) => c.poi)).status === "verified-over-budget",
  });
  exclusions.push(...selection.exclusions);

  if (selection.sequence.length === 0) {
    const allBlockedBy = (reason: Exclusion["reason"]) =>
      selection.exclusions.length > 0 && selection.exclusions.every((e) => e.reason === reason);
    const failure: LegacyJourneyFailure = allBlockedBy("exceeds-verified-budget")
      ? {
          code: "exceeds-budget",
          message: "Verified ticket costs exceed the budget for every matching site.",
        }
      : allBlockedBy("outside-operating-hours")
        ? {
            code: "outside-operating-hours",
            message: "No matching site can be visited within its operating hours from the chosen start time.",
          }
        : allBlockedBy("insufficient-remaining-time")
          ? {
              code: "insufficient-time",
              message: "No matching site can be visited within the available time.",
            }
          : {
              code: "selection-failed",
              message: "The current selection process could not construct a valid journey.",
            };
    return build("no-feasible-journey", failure);
  }

  // 7. Scheduling
  const stops = scheduleStops(
    selection.sequence,
    planner,
    startMinutes,
    preferences.interests.length,
  );
  if (!stops) {
    return build("no-feasible-journey", {
      code: "hard-gate-failed",
      message: "The selected stops could not be scheduled along known routes.",
    });
  }

  // 8. Final hard gate
  const draft = build("success", null, stops);
  const issues = runHardGate({
    entryPoint: dataset.entryPoint,
    entryWaitMinutes,
    stops: draft.stops,
    totals: {
      visit: draft.totalVisitMinutes,
      travel: draft.totalTravelMinutes,
      wait: draft.totalWaitMinutes,
      journey: draft.totalJourneyMinutes,
    },
    availableMinutes: preferences.availableMinutes,
    startMinutes,
    visitDate: preferences.visitDate,
    cost: draft.cost,
    poisById,
    connectionsById,
    siteAccess: dataset.siteAccess,
  });
  if (issues.length > 0) {
    return build("no-feasible-journey", {
      code: "hard-gate-failed",
      message: "The assembled journey failed final constraint checks.",
      issues,
    });
  }

  return draft;
}
