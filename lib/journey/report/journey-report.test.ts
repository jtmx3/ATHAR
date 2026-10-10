import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JourneyPreferences } from "@/types/journey";
import { generateJourneyFromDataset } from "../engine/generate-journey";
import type { JourneyDataset, JourneyResult } from "../engine/types";
import { petraPOIs, petraConnections, petraPricing, petraOperations, petraRouteGeometries } from "../petra-data";
import { buildJourneySpatialView } from "../spatial/journey-spatial-view";
import { buildJourneyReport } from "./build-journey-report";
import { resolveOperatingDay } from "../operating-hours";
import type { JourneyReport } from "./types";

const dataset: JourneyDataset = { pois: petraPOIs, entryPoint: petraEntryPoint, entryConnections: petraEntryConnections, connections: petraConnections, pricing: petraPricing, siteAccess: petraOperations.siteAccess };
const preferences: JourneyPreferences = { destination: "petra", visitorCategory: "jordanian", visitDate: "2026-10-16", startTime: "08:00", availableMinutes: 480, interests: ["history", "architecture"], budgetJOD: 100 };
function run(overrides: Partial<JourneyPreferences> = {}, source = dataset) {
  return generateJourneyFromDataset({ ...preferences, ...overrides }, source);
}
function report(result: JourneyResult = run(), source = dataset): JourneyReport {
  const value = buildJourneyReport(result, source);
  assert.ok(value);
  return value;
}
const international = (overnight: "yes" | "no"): Partial<JourneyPreferences> => ({ visitorCategory: "international", pricingEligibility: { residentInJordan: "no", temporaryPassportHolder: "no", arabNationality: "no", staysOvernightInJordan: overnight } });
function oneStop(): JourneyDataset {
  const source = structuredClone(dataset);
  source.pois = [source.pois.find(poi => poi.id === "petra-qasr-al-bint")!];
  source.connections = [];
  source.entryConnections = [{ ...petraEntryConnections[0], toPOIId: source.pois[0].id, travelMinutes: { value: 0, provenance: { confidence: "verified", sourceName: "Synthetic report fixture origin; not Petra access data" } } }];
  return source;
}
function deepFreeze(value: unknown) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
}

test("report A: standard Jordanian facts match the actual generated journey", () => {
  const result = run(), value = report(result);
  assert.equal(result.status, "success");
  assert.deepEqual(value.summary, { stopCount: 12, availableMinutes: 480, plannedMinutes: 406, unusedMinutes: 74, selectedInterests: ["history", "architecture"], visitDate: "2026-10-16", startTime: "08:00", endTime: result.endTime, budgetJOD: 100, visitorCategory: "jordanian" });
  assert.deepEqual(value.selection.stops.map(stop => stop.poiId), result.stops.map(stop => stop.poiId));
  assert.equal(value.selection.globalOptimalityClaimed, false);
  assert.equal(value.selection.scope, "generated-journey-current-attempt");
  assert.ok(value.limitations.includes("CURRENT_SELECTION_NOT_GLOBAL_OPTIMUM"));
  assert.equal(value.schedule.visitMinutes, 300);
  assert.equal(value.schedule.travelMinutes, 106);
});
test("report relevance is actual matched interests, separate from feasibility", () => {
  const result = run(), value = report(result);
  const qasr = value.selection.stops.find(stop => stop.poiId === "petra-qasr-al-bint")!;
  assert.equal(qasr.name, "Qasr al-Bint");
  assert.deepEqual(qasr.relevance, { code: "INTEREST_MATCH", matchedInterests: ["history", "architecture"], matchCount: 2, selectedInterestCount: 2 });
  for (const [index, stop] of value.selection.stops.entries()) {
    assert.deepEqual(stop.relevance.matchedInterests, result.stops[index].matchedInterests);
    assert.equal(stop.relevance.matchCount, result.stops[index].relevanceScore);
    assert.equal(stop.feasibility.time.plannedMinutes, result.totalJourneyMinutes);
    assert.deepEqual(stop.feasibility.operating, result.stops[index].availability);
  }
});
test("report B/E: verified admission without invented POI monetary items", () => {
  const result = run(), value = report(result);
  assert.equal(value.cost.verifiedTotalJOD, 1);
  assert.equal(value.cost.verifiedItems.length, 1);
  const entry = value.cost.verifiedItems[0];
  assert.equal(entry.category, "destination-entry");
  assert.equal(entry.amountJOD, 1);
  assert.equal(entry.confidence, "verified");
  assert.equal(entry.provenance?.sourceUrl, "https://www.visitpetra.jo/en/Petrafees");
  assert.equal(entry.provenance?.retrievedOn, "2026-09-29");
  assert.equal(value.cost.unconfirmedItems.length, 0);
  assert.ok(value.cost.unconfirmedItems.every(item => item.status === "unknown" && item.amountJOD === null && item.confidence === "unknown"));
  assert.deepEqual(value.cost.totalJourneyCost, { status: "verified-evaluated-tickets", amountJOD: value.cost.verifiedTotalJOD });
  assert.equal(value.cost.remainingAfterVerifiedCostsJOD, 99);
  assert.equal(value.cost.remainingBudgetBasis, "verified-costs-only");
  assert.ok(!JSON.stringify(value).includes("eligibilityId"));
  assert.equal(value.cost.hasUnknownCosts, false);
  assert.equal(value.cost.hasUnconfirmedCosts, false);
  assert.equal(value.cost.coverage, "destination-entry-and-selected-poi-tickets-only");
});
for (const [overnight, amount, label] of [["yes", 50, "Accommodated Visitors"], ["no", 90, "Non-Accommodated Visitors in Jordan"]] as const) test(`report C/D: International No/No/No/${overnight} preserves ${amount} JOD resolution`, () => {
  const result = run(international(overnight)), value = report(result);
  assert.equal(value.cost.verifiedTotalJOD, amount);
  assert.equal(value.cost.eligibility.status, "resolved");
  assert.equal(value.cost.eligibility.label, label);
  assert.equal(value.cost.eligibility.confidence, "verified");
  assert.equal(value.cost.remainingAfterVerifiedCostsJOD, 100 - amount);
  assert.deepEqual(value.cost.totalJourneyCost, { status: "verified-evaluated-tickets", amountJOD: value.cost.verifiedTotalJOD });
  assert.equal(value.cost.verifiedItems[0].evaluation.status, "known");
});
test("report F: every order, clock time, wait, offset and recorded route is copied exactly", () => {
  for (const input of [{}, { startTime: "06:00" as const }]) {
    const result = run(input), value = report(result);
    assert.deepEqual(value.schedule, { visitMinutes: result.totalVisitMinutes, travelMinutes: result.totalTravelMinutes, waitMinutes: result.totalWaitMinutes, plannedMinutes: result.totalJourneyMinutes });
    for (const [index, stop] of value.selection.stops.entries()) {
      const original = result.stops[index];
      assert.equal(stop.order, original.order);
      for (const key of Object.keys(stop.schedule) as (keyof typeof stop.schedule)[]) assert.deepEqual(stop.schedule[key], original[key]);
      assert.deepEqual(stop.feasibility.route, original.routeFromPrevious ? { code: "RECORDED_CONNECTION_PATH", leg: original.routeFromPrevious } : { code: "RECORDED_CONNECTION_PATH" });
    }
  }
});
test("report G: DEMO timing and UNKNOWN story/coordinates keep their own confidence", () => {
  const source = oneStop();
  source.pois[0].coordinates = { value: null, provenance: { confidence: "unknown", sourceName: "test" } };
  const value = report(run({}, source), source), stop = value.selection.stops[0];
  assert.equal(stop.confidence.visitDuration.confidence, "demo");
  assert.equal(stop.confidence.coordinates.confidence, "unknown");
  assert.equal(stop.confidence.interpretation.confidence, "unknown");
  assert.ok(value.limitations.includes("MODELED_TIMING_NOT_FULLY_VERIFIED"));
  assert.ok(value.limitations.includes("COORDINATES_NOT_FULLY_VERIFIED"));
  assert.ok(value.limitations.includes("INTERPRETATION_NOT_FULLY_VERIFIED"));
  assert.equal(stop.feasibility.operating.status, "within-operating-window");
  assert.ok(stop.confidence.operatingSources.some(source => source.provenance.confidence === "verified"));
});
test("report H: failed results never generate success reports", () => {
  for (const input of [{ startTime: "18:00" as const }, { ...international("yes"), budgetJOD: 20 }, { availableMinutes: 0 }]) {
    const result = run(input);
    assert.notEqual(result.status, "success");
    assert.equal(buildJourneyReport(result, dataset), null);
    assert.ok(result.failure);
  }
});
test("report I/J: deterministic, JSON serializable, detached and input-immutable", () => {
  const source = structuredClone(dataset), result = run({}, source), snapshot = structuredClone({ result, source });
  deepFreeze(result); deepFreeze(source);
  const first = report(result, source), second = report(result, source);
  assert.deepEqual(first, second);
  assert.deepEqual(JSON.parse(JSON.stringify(first)), first);
  first.selection.stops[0].schedule.arrivalTime.time = "23:00";
  first.summary.selectedInterests.push("adventure");
  first.confidence.dataQuality.counts.verified = 0;
  first.cost.verifiedItems[0].provenance!.sourceName = "changed";
  assert.deepEqual({ result, source }, snapshot);
  assert.deepEqual(report(result, source), second);
});
test("report exclusions retain only recorded current-attempt semantics", () => {
  const result = run({ availableMinutes: 60, interests: ["culture", "architecture"] }), value = report(result);
  assert.ok(value.selection.excludedAlternatives.length > 0);
  assert.deepEqual(value.selection.excludedAlternatives.map(item => ({ poiId: item.poiId, reason: item.observedReason })), result.diagnostics.exclusions.map(({ poiId, reason }) => ({ poiId, reason })));
  assert.ok(value.selection.excludedAlternatives.every(item => item.scope === "recorded-current-attempt"));
  assert.ok(value.limitations.includes("EXCLUSION_DETAILS_NOT_RETAINED"));
});
test("report operating citations refer only to the resolved season and preserve source confidence", () => {
  const source = oneStop();
  source.pois[0].availability = { value: null, provenance: { confidence: "unknown", sourceName: "test" } };
  const value = report(run({}, source), source), stop = value.selection.stops[0];
  assert.equal(stop.feasibility.operating.status, "within-operating-window");
  assert.equal(stop.confidence.operatingSources.length, 1);
  const resolved = resolveOperatingDay(source.siteAccess!, preferences.visitDate);
  assert.equal(resolved.status, "open");
  if (resolved.status !== "open") throw new Error("Expected open window");
  assert.deepEqual(stop.confidence.operatingSources[0].provenance, source.siteAccess!.value!.windows.find(window => window.id === resolved.windowId)?.provenance);
});
test("report known unverified prices are separate from verified total", () => {
  const source = oneStop();
  source.pricing.rules[0].provenance.confidence = "demo";
  const value = report(run({}, source), source);
  assert.equal(value.cost.verifiedTotalJOD, 0);
  assert.equal(value.cost.hasVerifiedPriceRecords, false);
  assert.equal(value.cost.remainingAfterVerifiedCostsJOD, 100);
  assert.ok(value.cost.unconfirmedItems.some(item => item.status === "unconfirmed-known" && item.amountJOD === 1 && item.confidence === "demo"));
  assert.equal(value.cost.totalJourneyCost.status, "unconfirmed");
});
test("report unresolved and ambiguous eligibility never become zero or a guessed category", () => {
  for (const pricingEligibility of [{}, { residentInJordan: "yes", temporaryPassportHolder: "no", arabNationality: "no", staysOvernightInJordan: "yes" }] as const) {
    const result = run({ visitorCategory: "international", pricingEligibility }), value = report(result);
    assert.equal(value.cost.eligibility.label, null);
    assert.ok(["incomplete", "ambiguous"].includes(value.cost.eligibility.status));
    assert.equal(value.cost.hasVerifiedPriceRecords, false);
    assert.ok(value.cost.unconfirmedItems.some(item => item.status === "unresolved" && item.amountJOD === null));
    assert.equal(value.cost.totalJourneyCost.amountJOD, null);
  }
});
test("report all evaluated verified ticket costs can be confirmed, without claiming all trip costs", () => {
  const source = oneStop();
  source.pois[0].pricing = { value: { model: "included-in-destination-ticket" }, provenance: { confidence: "verified", sourceName: "synthetic fixture" } };
  const value = report(run({}, source), source);
  assert.equal(value.cost.hasUnconfirmedCosts, false);
  assert.deepEqual(value.cost.totalJourneyCost, { status: "verified-evaluated-tickets", amountJOD: 1 });
  assert.ok(value.cost.verifiedItems.some(item => item.amountJOD === 0 && item.evaluation.status === "known" && item.evaluation.ruleId === null));
  assert.ok(value.limitations.includes("TICKET_COST_COVERAGE_ONLY"));
});
test("report missing enrichment never invents names or source URLs", () => {
  const result = run(), source = { ...dataset, pois: [], connections: [], pricing: { ...petraPricing, rules: [], eligibilityCategories: [] } };
  const value = report(result, source);
  assert.ok(value.selection.stops.every(stop => stop.name === null && stop.confidence.coordinates.confidence === "unknown"));
  assert.equal(value.cost.verifiedItems[0].provenance, null);
  assert.equal(value.cost.eligibility.label, null);
  assert.ok(value.limitations.includes("SUPPLEMENTAL_METADATA_MISSING"));
  assert.equal(value.cost.verifiedTotalJOD, result.cost.verifiedSubtotalJOD);
});
test("report route geometry reuses an existing matching spatial view, never 3D spacing", () => {
  const result = run(), spatial = buildJourneySpatialView(result, { ...dataset, routeGeometries: petraRouteGeometries });
  const value = buildJourneyReport(result, dataset, spatial)!;
  assert.equal(value.confidence.routeGeometry.status, "provided-spatial-view");
  assert.deepEqual(value.confidence.routeGeometry.legs.map(leg => leg.geometryConfidence), spatial.legs.map(leg => leg.geometryConfidence));
  assert.ok(value.limitations.includes("ROUTE_GEOMETRY_NOT_FULLY_VERIFIED"));
  assert.equal(report(result).confidence.routeGeometry.status, "not-assessed");
  const wrong = structuredClone(spatial); wrong.stops[0].poiId = "unrelated";
  assert.throws(() => buildJourneyReport(result, dataset, wrong), /same generated journey/);
});
test("report one-stop journey remains success without promising fuller alternatives", () => {
  const source = oneStop(), result = run({}, source), value = report(result, source);
  assert.equal(result.status, "success");
  assert.equal(value.summary.stopCount, 1);
  assert.equal(value.summary.plannedMinutes, 20);
  assert.equal(value.summary.unusedMinutes, 460);
  assert.equal(value.selection.stops[0].feasibility.route.code, "RECORDED_CONNECTION_PATH");
  assert.equal(value.selection.globalOptimalityClaimed, false);
  assert.equal(value.selection.stops[0].schedule.travelFromPreviousMinutes, 0);
});
