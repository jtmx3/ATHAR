import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { JourneyFailureState } from "./journey-failure-state";
import { JourneyEmptyState } from "../journey-empty-state";
import JourneyPage from "@/app/journey/page";
import { presentFailureReason, presentJourneyFailure } from "@/lib/journey/engine/failure-presentation";
import { generateJourneyFromDataset } from "@/lib/journey/engine/generate-journey";
import { petraPOIs, petraConnections, petraPricing, petraOperations } from "@/lib/journey/petra-data";
import { preferencesToSearchParams } from "@/lib/journey-preferences";
import type { JourneyFailure, JourneyFailureReason } from "@/lib/journey/engine/types";
import type { JourneyPreferences } from "@/types/journey";
const preferences: JourneyPreferences = { destination: "petra", visitorCategory: "jordanian", visitDate: "2026-10-16", startTime: "18:00", availableMinutes: 480, interests: ["history"], budgetJOD: 100 };
const base = generateJourneyFromDataset(preferences, { pois: petraPOIs, entryPoint: petraEntryPoint, entryConnections: petraEntryConnections, connections: petraConnections, pricing: petraPricing, siteAccess: petraOperations.siteAccess });
assert.notEqual(base.status, "success");
const affected = { candidateIds: ["internal-poi"], affectedCandidateCount: 1 };
const reasons: JourneyFailureReason[] = [
  { code: "OUTSIDE_VERIFIED_OPENING_HOURS", evidence: { ...affected, visitDate: preferences.visitDate, selectedStartTime: "18:00", windows: [{ poiId: "internal-poi", opens: "06:30", closes: "17:00", closed: false }] } },
  { code: "INSUFFICIENT_AVAILABLE_TIME", evidence: { ...affected, availableMinutes: 30, minimumRequiredMinutes: 80, requirements: [{ poiId: "internal-poi", minutes: 80, confidence: "demo" }] } },
  { code: "VERIFIED_BUDGET_EXCEEDED", evidence: { ...affected, visitorBudgetJOD: 20, minimumVerifiedRequiredCostJOD: 50, currency: "JOD", costBasis: "verified-lower-bound" } },
  { code: "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA", evidence: { ...affected, fields: ["visitDuration", "routeTravelTime"], observedConfidence: ["unknown", "demo"] } },
  { code: "NO_MATCHING_INTERESTS", evidence: { ...affected, selectedInterests: ["architecture"] } },
  { code: "CURRENT_SELECTION_FAILED", evidence: { stage: "selection", failedCheckCount: 1 } },
  { code: "INVALID_PREFERENCES", evidence: { fields: ["startTime", "budgetJOD", "internal-field"] } },
  { code: "NO_ELIGIBLE_LOCATIONS", evidence: { ...affected, candidateCount: 0 } },
];
function failure(reason: JourneyFailureReason): JourneyFailure {
  assert.ok(base.failure);
  return { ...base.failure, primaryReason: reason, reasons: [reason], suggestedActions: ["REVIEW_PREFERENCES"] };
}
function panel(value: JourneyFailure) {
  assert.notEqual(base.status, "success");
  if (base.status === "success") throw new Error("Expected failure");
  return renderToStaticMarkup(<JourneyFailureState result={{ ...base, failure: value }} />);
}
for (const reason of reasons) test(`failure UI: ${reason.code} has safe semantic copy`, () => {
  const html = panel(failure(reason));
  assert.ok(html.includes(presentFailureReason(reason).heading.replaceAll("'", "&#x27;")));
  assert.ok(html.includes("JOURNEY NEEDS ADJUSTMENT"));
  assert.ok(!html.includes("internal-poi"));
  assert.ok(!/No feasible journey exists|greedy|insertion failed|current-engine-attempt|Free|Verified 0 JOD|>0 JOD</.test(html));
});
test("failure UI: opening windows, modeled time and verified lower bound are formatted exactly", () => {
  assert.deepEqual(presentFailureReason(reasons[0]).evidence.map((item) => item.value), ["18:00", "06:30–17:00"]);
  assert.deepEqual(presentFailureReason(reasons[1]).evidence.map((item) => item.value), ["30 min", "At least 80 min"]);
  assert.match(presentFailureReason(reasons[1]).explanation, /not been verified/);
  assert.deepEqual(presentFailureReason(reasons[2]).evidence.map((item) => item.value), ["20 JOD", "At least 50 JOD"]);
  assert.deepEqual(presentFailureReason(reasons[6]).evidence.map((item) => item.value), ["Start time", "Budget"]);
});
test("failure UI: closed dates use verified closure evidence without inventing a window", () => {
  const reason = reasons[0]; assert.equal(reason.code, "OUTSIDE_VERIFIED_OPENING_HOURS");
  if (reason.code !== "OUTSIDE_VERIFIED_OPENING_HOURS") return;
  assert.equal(presentFailureReason({ ...reason, evidence: { ...reason.evidence, windows: [{ poiId: "x", opens: null, closes: null, closed: true }] } }).evidence[1].value, "Closed on this visit date");
});
test("failure UI: ordered reasons deduplicate and actions come only from engine", () => {
  const value = { ...failure(reasons[0]), reasons: [reasons[0], reasons[1], reasons[1], reasons[2]] as JourneyFailure["reasons"], suggestedActions: ["START_EARLIER", "INCREASE_AVAILABLE_TIME", "INCREASE_BUDGET", "REVIEW_PREFERENCES"] as JourneyFailure["suggestedActions"] };
  const presentation = presentJourneyFailure(value);
  assert.equal(presentation.additional.length, 2);
  assert.deepEqual(presentation.actions, ["Try an earlier start time", "Allow more time for your visit", "Try increasing your available budget", "Review your visit preferences"]);
  assert.ok(panel(value).includes("Other constraints ATHAR encountered"));
  assert.deepEqual(presentJourneyFailure({ ...value, suggestedActions: [] }).actions, []);
});
test("failure UI: preference editing preserves all input and eligibility answers", () => {
  if (base.status === "success") throw new Error("Expected failure");
  const requestedPreferences = { ...preferences, visitorCategory: "international" as const, pricingEligibility: { residentInJordan: "no" as const, temporaryPassportHolder: "no" as const, arabNationality: "no" as const, staysOvernightInJordan: "yes" as const } };
  const html = renderToStaticMarkup(<JourneyFailureState result={{ ...base, requestedPreferences }} />);
  const href = html.match(/href="([^"]+)"/)![1].replaceAll("&amp;", "&");
  assert.equal(href, `/plan?${preferencesToSearchParams(requestedPreferences)}`);
  assert.ok(html.includes("<h2")); assert.ok(html.includes("<dl")); assert.ok(html.includes("Edit Preferences"));
});
test("Journey page: no preferences retains the separate empty state", async () => {
  const html = renderToStaticMarkup(await JourneyPage({ searchParams: Promise.resolve({}) }));
  assert.ok(html.includes("No preferences yet")); assert.ok(!html.includes("JOURNEY NEEDS ADJUSTMENT"));
  assert.ok(renderToStaticMarkup(<JourneyEmptyState variant="missing" />).includes('href="/plan"'));
});
test("Journey page: real failure renders approved structured panel", async () => {
  const params = Object.fromEntries(preferencesToSearchParams(preferences));
  const html = renderToStaticMarkup(await JourneyPage({ searchParams: Promise.resolve(params) }));
  assert.ok(html.includes("JOURNEY NEEDS ADJUSTMENT")); assert.ok(!html.includes("Your journey</h2>"));
});
test("Journey page: successful normal and UNKNOWN-cost journeys retain existing sections", async () => {
  for (const visitorCategory of ["jordanian", "international"] as const) {
    const input = { ...preferences, startTime: "08:00" as const, visitorCategory };
    const html = renderToStaticMarkup(await JourneyPage({ searchParams: Promise.resolve(Object.fromEntries(preferencesToSearchParams(input))) }));
    assert.ok(!html.includes("JOURNEY NEEDS ADJUSTMENT"));
    for (const expected of ["Your visit preferences", "Your journey", "Journey timeline", "3D", "Prototype journey"]) assert.ok(html.includes(expected), expected);
    if (visitorCategory === "international") assert.ok(!html.includes("Verified 0 JOD"));
  }
});
