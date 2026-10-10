import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import JourneyPage from "@/app/journey/page";
import { buildJourneyReport } from "@/lib/journey/report/build-journey-report";
import { generateJourneyFromDataset, loadJourneyDataset } from "@/lib/journey/engine/generate-journey";
import { preferencesToSearchParams } from "@/lib/journey-preferences";
import type { JourneyPreferences } from "@/types/journey";
import { JourneyReportView } from "./journey-report-view";
const base: JourneyPreferences = { destination: "petra", visitorCategory: "jordanian", visitDate: "2026-10-16", startTime: "08:00", availableMinutes: 480, interests: ["history", "architecture"], budgetJOD: 100 };
async function reportFor(preferences = base) {
  const dataset = await loadJourneyDataset("petra");
  const result = generateJourneyFromDataset(preferences, dataset);
  const report = buildJourneyReport(result, dataset);
  assert.ok(report);
  return report;
}
async function page(preferences: JourneyPreferences) {
  return renderToStaticMarkup(await JourneyPage({ searchParams: Promise.resolve(Object.fromEntries(preferencesToSearchParams(preferences))) }));
}
test("report UI: Jordanian admission and qualified planned remainder, no fake stop charges", async () => {
  const report = await reportFor(), before = structuredClone(report);
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  assert.match(html, /Why this journey\?/);
  assert.match(html, /Planned verified costs<\/dt><dd[^>]*>1 JOD/);
  assert.match(html, /Available after planned verified costs<\/dt><dd[^>]*>99 JOD/);
  assert.ok(html.includes("Petra admission"));
  assert.ok(html.includes("Verified official price"));
  assert.ok(html.includes("This is not a full-trip total."));
  assert.ok(html.includes("Optional services and personal expenses are not included in this plan."));
  assert.equal(report.cost.unconfirmedItems.length, 0);
  assert.ok(!/Ticket coverage|Free|>0 JOD<|Charges needing confirmation/.test(html));
  assert.deepEqual(report, before);
});
for (const [overnight, price, label, remainder] of [["yes", 50, "Accommodated", 50], ["no", 90, "Non-Accommodated", 10]] as const) {
  test("report UI: actual international " + overnight + " admission", async () => {
    const report = await reportFor({ ...base, visitorCategory: "international", pricingEligibility: { residentInJordan: "no", temporaryPassportHolder: "no", arabNationality: "no", staysOvernightInJordan: overnight } });
    const html = renderToStaticMarkup(<JourneyReportView report={report} />);
    assert.equal(report.cost.verifiedTotalJOD, price);
    assert.equal(report.cost.remainingAfterVerifiedCostsJOD, remainder);
    assert.equal(report.cost.unconfirmedItems.length, 0);
    assert.ok(html.includes(price + " JOD")); assert.ok(html.includes(label));
    assert.ok(!html.includes("Ticket coverage"));
  });
}
test("report UI: amounts come from report, not pricing constants", async () => {
  const report = await reportFor();
  report.cost.verifiedTotalJOD = 7.25;
  report.cost.verifiedItems[0].amountJOD = 7.25;
  report.cost.remainingAfterVerifiedCostsJOD = 92.75;
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  assert.ok(html.includes("7.25 JOD")); assert.ok(html.includes("92.75 JOD"));
});
test("report UI: an explicit separate ticket without a price stays unconfirmed, never free", async () => {
  const dataset = structuredClone(await loadJourneyDataset("petra"));
  dataset.pois.find(poi => poi.id === "petra-qasr-al-bint")!.pricing = { value: { model: "separate-ticket" }, provenance: { confidence: "verified", sourceName: "synthetic test" } };
  const report = buildJourneyReport(generateJourneyFromDataset(base, dataset), dataset)!;
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  assert.equal(report.cost.unconfirmedItems.length, 1);
  assert.equal(report.cost.totalJourneyCost.status, "unconfirmed");
  assert.ok(html.includes("Qasr al-Bint — Price not yet confirmed"));
  assert.ok(html.includes("Some planned ticket costs are not yet confirmed."));
  assert.ok(!/Free|>0 JOD<|Ticket coverage/.test(html));
});
test("report UI: per-stop matches and schedule come from projection", async () => {
  const report = await reportFor();
  report.selection.stops[0].relevance.matchedInterests = ["photography"];
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  assert.ok(html.includes("Matches: Photography"));
  assert.ok(html.includes("Feasibility: Fits the generated visit schedule."));
  assert.ok(html.includes(report.selection.stops[0].schedule.visitStartTime.time));
});
test("report UI: no unsupported route claim and alternatives limited to attempt", async () => {
  const html = renderToStaticMarkup(<JourneyReportView report={await reportFor()} />);
  assert.ok(!/optimal route|best possible|shortest possible|greedy|cannot fit in your visit/i.test(html));
  assert.ok(html.includes("during this planning attempt"));
});
test("report UI: visitor guidance replaces raw confidence labels; exact evidence is collapsed", async () => {
  const report = await reportFor();
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  const details = html.match(/<details[^>]*><summary[^>]*>View sources &amp; planning details<\/summary>([\s\S]*?)<\/details>/);
  assert.ok(details); assert.ok(!details[0].match(/<details[^>]*\bopen\b/));
  assert.ok(details[1].includes("This is one generated journey, not a comparison of every possible itinerary."));
  for (const counts of Object.values(report.confidence.dataQuality.byField)) {
    for (const [state, count] of Object.entries(counts)) if (count > 0) assert.ok(details[1].includes(count + " " + ({verified: "officially verified", estimated: "planning estimate", demo: "prototype planning assumption", unknown: "not yet confirmed"}[state as "verified" | "estimated" | "demo" | "unknown"])));
  }
  const visitor = html.replace(details[0], "");
  assert.ok(visitor.includes("Walking times and suggested stop durations are planning estimates and may vary on site."));
  assert.ok(!/DEMO|UNKNOWN|VERIFIED/.test(visitor));
  assert.ok(html.includes('rel="noopener noreferrer"'));
  report.cost.verifiedItems[0].provenance!.sourceUrl = "javascript:alert(1)";
  assert.ok(!renderToStaticMarkup(<JourneyReportView report={report} />).includes("javascript:"));
});
test("report UI: guidance responds to actual confidence instead of hardcoded defaults", async () => {
  const report = await reportFor();
  report.confidence.dataQuality.byField.visitDuration = { verified: 12, demo: 0, estimated: 0, unknown: 0 };
  report.confidence.dataQuality.byField.routeTravelTime = { verified: 11, demo: 0, estimated: 0, unknown: 0 };
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  assert.ok(!html.includes("Walking times and suggested stop durations are planning estimates and may vary on site."));
});
test("report UI: unresolved admission price is retained as real uncertainty", async () => {
  const report = await reportFor({ ...base, visitorCategory: "international" });
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  assert.equal(report.cost.unconfirmedItems.length, 1);
  assert.ok(html.includes("Petra admission — Price not yet confirmed"));
  assert.ok(!html.includes("Ticket coverage"));
});
test("Journey page: report follows core journey with one authoritative cost presentation", async () => {
  const html = await page(base);
  for (const title of ["Journey timeline", "3D", "Why this journey?", "Journey cost"]) assert.ok(html.includes(title));
  assert.ok(html.indexOf("Journey timeline") < html.indexOf("Why this journey?"));
  assert.ok(!html.includes("Cost feasibility"));
  assert.match(html, /Stops selected<\/dt><dd[^>]*>12/);
  assert.match(html, /Planned time<\/dt><dd[^>]*>6 hours 46 minutes/);
});
for (const [overnight, price] of [["yes", 50], ["no", 90]] as const) {
  test("Journey page: budget 20 still fails against verified admission " + price, async () => {
    const html = await page({ ...base, visitorCategory: "international", budgetJOD: 20, pricingEligibility: { residentInJordan: "no", temporaryPassportHolder: "no", arabNationality: "no", staysOvernightInJordan: overnight } });
    assert.ok(html.includes("JOURNEY NEEDS ADJUSTMENT"));
    assert.ok(html.includes("At least " + price + " JOD"));
    assert.ok(!html.includes("Why this journey?"));
  });
}
test("Journey page: opening failure has no success report", async () => {
  const html = await page({ ...base, startTime: "18:00" });
  assert.ok(html.includes("JOURNEY NEEDS ADJUSTMENT")); assert.ok(!html.includes("Why this journey?"));
});
test("Journey page: absent preferences have no report", async () => {
  const html = renderToStaticMarkup(await JourneyPage({ searchParams: Promise.resolve({}) }));
  assert.ok(html.includes("No preferences yet")); assert.ok(!html.includes("Why this journey?"));
});

test("official J/K: readable details disclose inherited access and traceable map sources", async () => {
  const html = renderToStaticMarkup(<JourneyReportView report={await reportFor()} />);
  assert.ok(!/\bDEMO\b|\bUNKNOWN\b|\bVERIFIED\b/.test(html));
  assert.ok(html.includes("Inherited Petra site access"));
  assert.ok(html.includes("no independent stop schedule"));
  assert.ok(html.includes("Checked 2026-10-05"));
  assert.ok(html.includes("PETRADigitalMapAndroid.kmz"));
  assert.ok(!html.includes("generated journey is an official Petra itinerary"));
});
test("official C/E: Timeline labels share access basis without independent Museum certainty", async () => {
  const html = await page(base);
  assert.ok(html.includes("Inherited Petra site access 06:30–17:00"));
  assert.ok(html.includes("independent stop access still needs confirmation"));
  assert.ok(!html.includes("Open 06:30–17:00 (verified)"));
});

test("planning information: exactly four qualified points, readable grouped details and unchanged result", async () => {
  const dataset = await loadJourneyDataset("petra");
  const result = generateJourneyFromDataset(base, dataset);
  const report = buildJourneyReport(result, dataset)!;
  const beforeResult = structuredClone(result), beforeReport = structuredClone(report);
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  const section = html.match(/<section aria-labelledby="report-confidence-title"[\s\S]*?<\/section>/)![0];
  const defaultView = section.split("<details")[0];
  assert.match(defaultView, />Planning information<\/h3>/);
  assert.ok(defaultView.includes("ATHAR uses verified Petra information where available and clearly identifies planning estimates."));
  for (const copy of [
    "Access is planned using verified Petra operating information.",
    "Route structure uses official Petra trail information where available.",
    "Walking times and suggested stop durations are planning estimates and may vary on site.",
    "Some details may still require confirmation during your visit.",
  ]) assert.ok(defaultView.includes(copy));
  assert.equal((defaultView.match(/<li>/g) ?? []).length, 4);
  assert.ok(!/\bDEMO\b|\bUNKNOWN\b|\bVERIFIED\b/.test(defaultView));
  assert.ok(!/<details[^>]*\bopen\b/.test(section));
  assert.ok(section.includes("View sources &amp; planning details"));
  for (const label of ["Officially verified information", "Planning estimates", "Items still requiring confirmation", "Sources &amp; verification"]) assert.ok(section.includes(label));
  assert.ok(section.includes("Petra Museum: independent access details are not yet confirmed; the schedule is constrained by Petra’s site window."));
  for (const url of ["PETRADigitalMapAndroid.kmz", "Openinghours", "pdtra.gov.jo", "Trail/1"]) assert.ok(section.includes(url));
  assert.ok(section.includes("Checked 2026-10-05"));
  assert.deepEqual(report, beforeReport);
  assert.deepEqual(result, beforeResult);
});

test("planning information: unverified operating and route evidence never gets a verified summary", async () => {
  const report = await reportFor();
  report.confidence.dataQuality.byField.siteHours = { verified: 0, estimated: 0, demo: 0, unknown: 12 };
  report.confidence.dataQuality.byField.routeRelationship = { verified: 0, estimated: 0, demo: 11, unknown: 0 };
  const html = renderToStaticMarkup(<JourneyReportView report={report} />);
  const defaultView = html.match(/<section aria-labelledby="report-confidence-title"[\s\S]*?<details/)![0];
  assert.ok(defaultView.includes("Site operating information still needs confirmation before your visit."));
  assert.ok(defaultView.includes("Route connections include planning assumptions and require confirmation on site."));
  assert.ok(!defaultView.includes("Access is planned using verified Petra operating information."));
  assert.ok(!defaultView.includes("Route structure uses official Petra trail information where available."));
});