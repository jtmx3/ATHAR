import { resolveOperatingDay } from "../operating-hours";
import { findPricingRule } from "../pricing";
import type { OperatingSchedule, Provenance, SourcedValue } from "../types";
import type { CostLine, JourneyDataset, JourneyResult } from "../engine/types";
import type { JourneySpatialView } from "../spatial/journey-spatial-view";
import type { JourneyReport, JourneyReportLimitation, ReportCostEvaluation, ReportCostItem, ReportFactConfidence } from "./types";

const copyProvenance = (provenance?: Provenance | null): Provenance | null => provenance ? Object.fromEntries(Object.entries(provenance).filter(([, value]) => value !== undefined)) as Provenance : null;
const fact = (provenance?: Provenance): ReportFactConfidence => ({ confidence: provenance?.confidence ?? "unknown", provenance: copyProvenance(provenance) });

/** Keep traceable rule/reason data without leaking an unnecessary official-class ID. */
function costEvaluation(line: CostLine): ReportCostEvaluation {
  if (line.status === "known" && "eligibilityId" in line) {
    const { eligibilityId, ...evaluation } = line;
    void eligibilityId;
    return evaluation;
  }
  return line;
}
/** Only attaches the source of the existing resolver's winning open window, never all schedule citations. */
function operatingSource(schedule: SourcedValue<OperatingSchedule> | undefined, date: string): Provenance | null {
  if (!schedule || schedule.value === null) return null;
  const day = resolveOperatingDay(schedule, date);
  if (day.status !== "open") return null;
  const window = schedule.value.windows.find(item => item.id === day.windowId);
  return window ? copyProvenance({ ...window.provenance, confidence: day.confidence }) : null;
}

/** Pure projection. Dataset must be the same snapshot used to generate result. No planning, pricing resolution or network calls. */
export function buildJourneyReport(result: JourneyResult, dataset: JourneyDataset, spatialView?: JourneySpatialView | null): JourneyReport | null {
  if (result.status !== "success") return null;
  const pois = new Map(dataset.pois.map(poi => [poi.id, poi]));
  const connections = new Map([...(dataset.entryConnections ?? []), ...dataset.connections].map(connection => [connection.id, connection]));
  const limitations = new Set<JourneyReportLimitation>(["CURRENT_SELECTION_NOT_GLOBAL_OPTIMUM", "TICKET_COST_COVERAGE_ONLY"]);
  const stops = result.stops.map(stop => {
    const poi = pois.get(stop.poiId);
    if (!poi) limitations.add("SUPPLEMENTAL_METADATA_MISSING");
    const operatingSources: { kind: "site-hours" | "poi-hours"; provenance: Provenance }[] = [];
    if (stop.availability.status === "within-operating-window") {
      for (const [kind, schedule, usedConfidence] of [
        ["site-hours", dataset.siteAccess, stop.availability.siteConfidence],
        ["poi-hours", poi?.availability, stop.availability.poiConfidence],
      ] as const) {
        if (usedConfidence === null) continue;
        const provenance = operatingSource(schedule, result.requestedPreferences.visitDate);
        if (provenance && provenance.confidence === usedConfidence) operatingSources.push({ kind, provenance });
        else limitations.add("SUPPLEMENTAL_METADATA_MISSING");
      }
    }
    return {
      poiId: stop.poiId, name: poi?.name ?? null, order: stop.order,
      relevance: { code: "INTEREST_MATCH" as const, matchedInterests: stop.matchedInterests, matchCount: stop.matchedInterests.length, selectedInterestCount: result.requestedPreferences.interests.length },
      feasibility: {
        time: { code: "GENERATED_SCHEDULE_WITHIN_AVAILABLE_TIME" as const, plannedMinutes: result.totalJourneyMinutes, availableMinutes: result.availableMinutes },
        operating: stop.availability,
        route: stop.routeFromPrevious ? { code: "RECORDED_CONNECTION_PATH" as const, leg: stop.routeFromPrevious } : { code: "MISSING_RECORDED_PATH" as const },
      },
      schedule: {
        arrivalTime: stop.arrivalTime, visitStartTime: stop.visitStartTime, departureTime: stop.departureTime,
        arrivalOffsetMinutes: stop.arrivalOffsetMinutes, visitStartOffsetMinutes: stop.visitStartOffsetMinutes,
        departureOffsetMinutes: stop.departureOffsetMinutes, visitMinutes: stop.visitMinutes,
        waitBeforeVisitMinutes: stop.waitBeforeVisitMinutes, travelFromPreviousMinutes: stop.travelFromPreviousMinutes,
      },
      confidence: {
        visitDuration: fact(poi?.visitDuration.provenance), coordinates: fact(poi?.coordinates.provenance),
        interpretation: fact(poi?.interpretation.provenance), operatingSources,
        accessEvidence: stop.availability.status === "within-operating-window" && stop.availability.basis === "inherited-site" ? copyProvenance(poi?.accessBasis?.provenance) : null,
        monumentEvidence: copyProvenance(poi?.monumentProvenance),
        connections: (stop.routeFromPrevious?.connectionIds ?? []).map(connectionId => {
          const connection = connections.get(connectionId);
          if (!connection) limitations.add("SUPPLEMENTAL_METADATA_MISSING");
          return { connectionId, relationship: fact(connection?.relationship.provenance), travelTime: fact(connection?.travelMinutes.provenance) };
        }),
      },
    };
  });
  const items: ReportCostItem[] = result.cost.lines.map(line => {
    const poi = line.poiId ? pois.get(line.poiId) : undefined;
    const rule = line.status === "known" && line.ruleId ? findPricingRule(dataset.pricing, line.ruleId) : undefined;
    const provenance = rule?.provenance ?? (line.status === "known" && line.ruleId === null ? poi?.pricing.provenance : undefined) ?? null;
    if (line.status === "known" && !provenance) limitations.add("SUPPLEMENTAL_METADATA_MISSING");
    const base = { category: line.item, poiId: line.poiId, name: poi?.name ?? null, provenance: copyProvenance(provenance), evaluation: costEvaluation(line) };
    if (line.status === "known") return line.confidence === "verified"
      ? { ...base, status: "verified", amountJOD: line.amountJOD, confidence: "verified" }
      : { ...base, status: "unconfirmed-known", amountJOD: line.amountJOD, confidence: line.confidence };
    return { ...base, status: line.status === "unknown" ? "unknown" : "unresolved", amountJOD: null, confidence: "unknown" };
  });
  const verifiedItems = items.filter(item => item.status === "verified");
  const unconfirmedItems = items.filter(item => item.status !== "verified");
  const eligibility = result.cost.eligibility;
  const eligibilityLabel = eligibility.status === "resolved" ? dataset.pricing.eligibilityCategories.find(category => category.id === eligibility.eligibilityId)?.label ?? null : null;
  const hasUnconfirmedCosts = unconfirmedItems.length > 0;
  if (hasUnconfirmedCosts) limitations.add("COSTS_UNCONFIRMED");
  if (result.operational.status !== "verified") limitations.add("OPERATING_INFORMATION_NOT_FULLY_VERIFIED");
  const quality = result.dataQuality.byField;
  const unverified = (counts: typeof quality.visitDuration) => counts.demo + counts.estimated + counts.unknown > 0;
  if (unverified(quality.visitDuration) || unverified(quality.routeTravelTime)) limitations.add("MODELED_TIMING_NOT_FULLY_VERIFIED");
  if (unverified(quality.coordinates)) limitations.add("COORDINATES_NOT_FULLY_VERIFIED");
  if (unverified(quality.interpretation)) limitations.add("INTERPRETATION_NOT_FULLY_VERIFIED");
  const excludedAlternatives = result.diagnostics.exclusions.filter(exclusion => !result.stops.some(stop => stop.poiId === exclusion.poiId)).map(exclusion => ({ poiId: exclusion.poiId, name: pois.get(exclusion.poiId)?.name ?? null, observedReason: exclusion.reason, scope: "recorded-current-attempt" as const }));
  if (excludedAlternatives.length) limitations.add("EXCLUSION_DETAILS_NOT_RETAINED");
  let routeGeometry: JourneyReport["confidence"]["routeGeometry"] = { status: "not-assessed", legs: [] };
  if (spatialView) {
    if (JSON.stringify(spatialView.entry) !== JSON.stringify({ point: result.entryPoint, access: result.entryAccess, waitMinutes: result.entryWaitMinutes, startTime: result.startTime })) throw new Error("Spatial view must describe the same generated journey entry access");
    const expectedLegs = result.stops.slice(1).flatMap(stop => stop.routeFromPrevious ? [stop.routeFromPrevious] : []);
    if (spatialView.destination !== result.destination || spatialView.stops.length !== stops.length || spatialView.stops.some((stop, index) => stop.poiId !== stops[index].poiId || stop.order !== stops[index].order) || spatialView.legs.length !== expectedLegs.length || spatialView.legs.some((leg, index) => leg.fromPoiId !== expectedLegs[index].fromPOIId || leg.toPoiId !== expectedLegs[index].toPOIId || leg.travelMinutes !== expectedLegs[index].minutes || JSON.stringify(leg.poiPath) !== JSON.stringify(expectedLegs[index].poiPath) || JSON.stringify(leg.segments.map(segment => segment.connectionId)) !== JSON.stringify(expectedLegs[index].connectionIds))) throw new Error("Spatial view must describe the same generated journey");
    routeGeometry = { status: "provided-spatial-view", legs: spatialView.legs.map(({ order, fromPoiId, toPoiId, geometryConfidence }) => ({ order, fromPoiId, toPoiId, geometryConfidence })) };
    if (routeGeometry.legs.some(leg => leg.geometryConfidence !== "verified")) limitations.add("ROUTE_GEOMETRY_NOT_FULLY_VERIFIED");
  } else limitations.add("ROUTE_GEOMETRY_NOT_ASSESSED");
  return structuredClone({
    version: "journey-report/v1", engineVersion: result.engineVersion, destination: result.destination,
    entry: { point: result.entryPoint, access: result.entryAccess, waitMinutes: result.entryWaitMinutes, startTime: result.startTime },
    summary: { stopCount: result.stops.length, availableMinutes: result.availableMinutes, plannedMinutes: result.totalJourneyMinutes, unusedMinutes: result.availableMinutes - result.totalJourneyMinutes, selectedInterests: result.requestedPreferences.interests, visitDate: result.requestedPreferences.visitDate, startTime: result.startTime, endTime: result.endTime, budgetJOD: result.cost.budgetJOD, visitorCategory: result.cost.visitorCategory },
    selection: { scope: "generated-journey-current-attempt", sequencing: "RECORDED_ROUTED_INSERTION_ORDER", globalOptimalityClaimed: false, stops, excludedAlternatives },
    schedule: { visitMinutes: result.totalVisitMinutes, travelMinutes: result.totalTravelMinutes, waitMinutes: result.totalWaitMinutes, plannedMinutes: result.totalJourneyMinutes },
    cost: {
      currency: result.cost.currency, budgetJOD: result.cost.budgetJOD, evaluationStatus: result.cost.status,
      eligibility: { status: eligibility.status, label: eligibilityLabel, confidence: eligibility.status === "resolved" ? eligibility.confidence : "unknown" },
      verifiedItems, unconfirmedItems, verifiedTotalJOD: result.cost.verifiedSubtotalJOD,
      hasVerifiedPriceRecords: verifiedItems.some(item => item.evaluation.status === "known" && item.evaluation.ruleId !== null),
      hasUnknownCosts: result.cost.unknownLineCount > 0, hasUnconfirmedCosts,
      remainingAfterVerifiedCostsJOD: result.cost.budgetJOD - result.cost.verifiedSubtotalJOD, remainingBudgetBasis: "verified-costs-only",
      totalJourneyCost: result.cost.status === "verified-within-budget" && result.cost.totalJOD !== null ? { status: "verified-evaluated-tickets", amountJOD: result.cost.totalJOD } : { status: "unconfirmed", amountJOD: null },
      coverage: "destination-entry-and-selected-poi-tickets-only",
    },
    confidence: { dataQuality: result.dataQuality, operational: result.operational, routeGeometry },
    limitations: [...limitations],
  });
}
