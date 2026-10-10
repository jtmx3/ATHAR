import { clockTimeToMinutes } from "@/lib/time";
import type { JourneyPreferences } from "@/types/journey";
import { weakestConfidence, isKnown, lowestConfidence, type DataConfidence } from "../types";
import { resolveStopAvailability } from "./eligibility";
import type { RankedCandidate } from "./scoring";
import { simulateSequence } from "./scheduling";
import type { RoutePlanner } from "./routing";
import type { CostFeasibility, JourneyDataset, JourneyDiagnostics, JourneyFailureAction, JourneyFailureExplanation, JourneyFailureReason, LegacyJourneyFailure } from "./types";

type Context = {
  legacy: LegacyJourneyFailure;
  invalidFields: string[];
  preferences: JourneyPreferences;
  dataset: JourneyDataset;
  diagnostics: JourneyDiagnostics;
  ranked: RankedCandidate[];
  planner?: RoutePlanner;
  costFor: (pois: JourneyDataset["pois"]) => CostFeasibility;
};
const affected = (candidateIds: string[]) => ({ candidateIds, affectedCandidateCount: candidateIds.length });
const confidenceOrder: DataConfidence[] = ["verified", "estimated", "demo", "unknown"];

/** Diagnostic projection only: does not rank, accept, reject or reschedule engine output. */
export function explainJourneyFailure({ legacy, invalidFields, preferences, dataset, diagnostics, ranked, planner, costFor }: Context): JourneyFailureExplanation {
  const candidates = dataset.pois.filter(p => p.destinationId === preferences.destination);
  const start = clockTimeToMinutes(preferences.startTime) ?? 0;
  const connectionMap = new Map([...(dataset.entryConnections ?? []), ...dataset.connections].map(c => [c.id, c]));
  const accessConfidence = (id: string): DataConfidence => {
    const leg = planner?.entryPoint ? planner.route(planner.entryPoint.id, id) : null;
    return weakestConfidence((leg?.connectionIds ?? []).map(id => connectionMap.get(id)?.travelMinutes.provenance.confidence ?? "unknown"));
  };
  const reasons: JourneyFailureReason[] = [];
  let stage: JourneyFailureExplanation["stage"] = "selection";
  const data = (ids: string[], fields: Extract<JourneyFailureReason, { code: "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA" }>["evidence"]["fields"], confidence: DataConfidence[]) => {
    reasons.push({ code: "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA", evidence: {
      ...affected(ids), fields, observedConfidence: confidenceOrder.filter(c => confidence.includes(c)),
      ...(fields.includes("entryAccess") ? { access: { entryId: planner?.entryPoint?.id ?? null, unusableConnectionIds: [...(planner?.unusableConnectionIds ?? [])], candidates: ids.map(poiId => {
        const route = planner?.entryPoint ? planner.route(planner.entryPoint.id, poiId) : null;
        return { poiId, path: route?.poiPath ?? null, minutes: route?.minutes ?? null, confidence: accessConfidence(poiId) };
      }) } } : {}),
    } });
  };
  switch (legacy.code) {
    case "invalid-preferences":
      stage = "validation";
      reasons.push({ code: "INVALID_PREFERENCES", evidence: { fields: invalidFields } });
      break;
    case "no-candidate-pois":
      stage = "candidates";
      reasons.push({ code: "NO_ELIGIBLE_LOCATIONS", evidence: { ...affected([]), candidateCount: 0 } });
      break;
    case "no-plannable-pois":
      stage = "data-eligibility";
      data(diagnostics.exclusions.filter(e => e.reason === "missing-visit-duration").map(e => e.poiId), ["visitDuration"],
        candidates.map(p => p.visitDuration.provenance.confidence));
      break;
    case "no-matching-pois":
      stage = "ranking";
      reasons.push({ code: "NO_MATCHING_INTERESTS", evidence: {
        ...affected(diagnostics.exclusions.filter(e => e.reason === "no-matching-interest").map(e => e.poiId)),
        selectedInterests: [...preferences.interests],
      } });
      break;
    case "all-closed-on-visit-date": {
      stage = "operational-filtering";
      const closures = candidates.filter(p => diagnostics.exclusions.some(e => e.poiId === p.id && e.reason === "closed-on-visit-date"))
        .map(p => ({ poiId: p.id, availability: resolveStopAvailability(p, preferences.visitDate, dataset.siteAccess) }));
      const verified = closures.filter(p => p.availability.status === "closed" && p.availability.confidence === "verified");
      const uncertain = closures.filter(p => !verified.includes(p));
      // Unverified enforced constraints are a data-confidence limitation, never verified closure.
      if (uncertain.length) data(uncertain.map(p => p.poiId), ["operatingHours"], uncertain.map(p => p.availability.status === "closed" ? p.availability.confidence as DataConfidence : "unknown"));
      if (verified.length) reasons.push({ code: "OUTSIDE_VERIFIED_OPENING_HOURS", evidence: {
        ...affected(verified.map(p => p.poiId)), visitDate: preferences.visitDate, selectedStartTime: preferences.startTime,
        windows: verified.map(p => ({ poiId: p.poiId, opens: null, closes: null, closed: true })),
      } });
      break;
    }
    case "hard-gate-failed":
      stage = legacy.issues ? "hard-gate" : "scheduling";
      reasons.push({ code: "CURRENT_SELECTION_FAILED", evidence: { stage, failedCheckCount: legacy.issues?.length ?? 1 } });
      break;
    default: {
      // An empty selector has never accepted a seed: every rejection is a single-stop trial.
      const blocked = (reason: string) => ranked.filter(c => diagnostics.exclusions.some(e => e.poiId === c.poi.id && e.reason === reason));
      const outside = blocked("outside-operating-hours");
      const verified = outside.filter(c => c.availability.status === "within-operating-window" && c.availability.confidence === "verified" &&
        (start >= c.availability.closesMinutes || (c.poi.visitDuration.provenance.confidence === "verified" && accessConfidence(c.poi.id) === "verified")));
      const uncertain = outside.filter(c => !verified.includes(c));
      const unroutable = blocked("no-usable-route");
      if (uncertain.length || unroutable.length) data([...uncertain, ...unroutable].map(c => c.poi.id),
        [...(uncertain.some(c => c.availability.status !== "within-operating-window" || c.availability.confidence !== "verified") ? ["operatingHours" as const] : []), ...((unroutable.length || uncertain.some(c => accessConfidence(c.poi.id) !== "verified")) ? ["routeTravelTime" as const, "entryAccess" as const] : []), ...(uncertain.some(c => c.poi.visitDuration.provenance.confidence !== "verified") ? ["visitDuration" as const] : [])],
        uncertain.map(c => weakestConfidence([c.availability.status === "within-operating-window" ? c.availability.confidence : "unknown", c.poi.visitDuration.provenance.confidence, accessConfidence(c.poi.id)])).concat(unroutable.length ? ["unknown"] : []));
      if (verified.length) reasons.push({ code: "OUTSIDE_VERIFIED_OPENING_HOURS", evidence: {
        ...affected(verified.map(c => c.poi.id)), visitDate: preferences.visitDate, selectedStartTime: preferences.startTime,
        windows: verified.flatMap(c => c.availability.status === "within-operating-window" ? [{ poiId: c.poi.id, opens: c.availability.opens, closes: c.availability.closes, closed: false }] : []),
      } });
      const requirements = blocked("insufficient-remaining-time").flatMap(c => {
        const trial = planner ? simulateSequence([c], planner, start) : null;
        if (!trial?.ok) return [];
        const durationConfidence: DataConfidence = isKnown(c.poi.visitDuration) ? c.poi.visitDuration.provenance.confidence : "unknown";
        const confidence: DataConfidence = c.availability.status === "within-operating-window" && trial.waitMinutes > 0 && durationConfidence !== "unknown"
          ? lowestConfidence(durationConfidence, c.availability.confidence) : durationConfidence;
        return [{ poiId: c.poi.id, minutes: trial.totalMinutes, confidence: weakestConfidence([confidence, accessConfidence(c.poi.id)]) }];
      });
      if (requirements.length) reasons.push({ code: "INSUFFICIENT_AVAILABLE_TIME", evidence: {
        ...affected(requirements.map(r => r.poiId)), availableMinutes: preferences.availableMinutes,
        minimumRequiredMinutes: Math.min(...requirements.map(r => r.minutes)), requirements,
      } });
      const budget = blocked("exceeds-verified-budget").map(c => ({ poiId: c.poi.id, cost: costFor([c.poi]) })).filter(c => c.cost.status === "verified-over-budget");
      if (budget.length) reasons.push({ code: "VERIFIED_BUDGET_EXCEEDED", evidence: {
        ...affected(budget.map(c => c.poiId)), visitorBudgetJOD: preferences.budgetJOD,
        minimumVerifiedRequiredCostJOD: Math.min(...budget.map(c => c.cost.verifiedSubtotalJOD)), currency: "JOD", costBasis: "verified-lower-bound",
      } });
    }
  }
  if (!reasons.length) reasons.push({ code: "CURRENT_SELECTION_FAILED", evidence: { stage: "selection", failedCheckCount: 0 } });
  const ordered: [JourneyFailureReason, ...JourneyFailureReason[]] = [reasons[0], ...reasons.slice(1)];
  const actions: JourneyFailureAction[] = [];
  for (const reason of ordered) {
    if (reason.code === "INSUFFICIENT_AVAILABLE_TIME") actions.push("INCREASE_AVAILABLE_TIME");
    else if (reason.code === "VERIFIED_BUDGET_EXCEEDED") actions.push("INCREASE_BUDGET");
    else if (reason.code === "OUTSIDE_VERIFIED_OPENING_HOURS" && stage === "selection" && reason.evidence.windows.some(w => {
      const candidate = ranked.find(c => c.poi.id === w.poiId);
      return w.opens !== null && w.closes !== null && candidate && (clockTimeToMinutes(w.closes)! - clockTimeToMinutes(w.opens)!) >= candidate.visitMinutes;
    })) actions.push("START_EARLIER");
    else actions.push("REVIEW_PREFERENCES");
  }
  return { scope: "current-engine-attempt", stage, primaryReason: ordered[0], reasons: ordered, suggestedActions: [...new Set(actions)] };
}
