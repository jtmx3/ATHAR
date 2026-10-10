import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";

import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { petraPOIs, petraConnections, petraOperations, petraPricing, petraTrails, petraRouteGeometries } from "./petra-data";
import { officialMapCoordinate, petraOfficialMapPoints, PETRA_MAP_SOURCE } from "./petra-official-map";
import { resolveOperatingDay } from "./operating-hours";
import { resolveStopAvailability } from "./engine/eligibility";
import { generateJourneyFromDataset } from "./engine/generate-journey";
import { buildJourneyReport } from "./report/build-journey-report";
import { validateHeritageDataset, getProjectValidationContext } from "./validation";
import type { JourneyPreferences } from "@/types/journey";
const poi = (id: string) => petraPOIs.find(p => p.id === id)!;
const dataset = { pois: petraPOIs, entryPoint: petraEntryPoint, entryConnections: petraEntryConnections, connections: petraConnections, pricing: petraPricing, siteAccess: petraOperations.siteAccess };
const preferences: JourneyPreferences = { destination: "petra", visitorCategory: "jordanian", visitDate: "2026-10-16", startTime: "08:00", availableMinutes: 480, interests: ["history", "architecture"], budgetJOD: 100 };

test("official A: Monastery's directly published daily hours have current provenance", () => {
  const monastery = poi("petra-monastery");
  const day = resolveOperatingDay(monastery.availability, preferences.visitDate);
  assert.ok(day.status === "open");
  assert.equal(day.opens, "06:30"); assert.equal(day.closes, "17:00");
  assert.equal(day.confidence, "verified");
  assert.equal(monastery.availability.provenance.sourceUrl, "https://visitpetra.jo/en/Location/90");
  assert.equal(monastery.availability.provenance.retrievedOn, "2026-10-05");
});
test("official B/C/D: Winged Lions inherits site access without fabricating its own hours", () => {
  const lions = poi("petra-temple-of-winged-lions");
  assert.equal(lions.availability.value, null);
  assert.equal(lions.accessBasis?.value, "INHERITED_SITE_WINDOW");
  assert.match(lions.monumentProvenance!.sourceUrl!, /pdtra.gov.jo/);
  const day = resolveStopAvailability(lions, preferences.visitDate, dataset.siteAccess);
  assert.ok(day.status === "within-operating-window");
  assert.equal(day.basis, "inherited-site"); assert.equal(day.poiConfidence, null);
  assert.equal(day.siteConfidence, "verified"); assert.equal(day.closes, "17:00");
  assert.equal(resolveOperatingDay(lions.availability, preferences.visitDate).status, "unknown");
});
test("official inheritance requires evidence; unknown site dates and closure are not assumed open", () => {
  const lions = poi("petra-temple-of-winged-lions");
  const noEvidence = { ...lions, accessBasis: undefined };
  const day = resolveStopAvailability(noEvidence, preferences.visitDate, dataset.siteAccess);
  assert.ok(day.status === "within-operating-window" && day.basis === "site-only");
  assert.equal(resolveStopAvailability(lions, "2027-06-01", dataset.siteAccess).status, "unverified");
  const closed = structuredClone(dataset.siteAccess);
  assert.ok(closed?.value); closed.value.windows[1].hours = null;
  assert.equal(resolveStopAvailability(lions, preferences.visitDate, closed).status, "closed");
  const bad = structuredClone(lions);
  if (bad.accessBasis) delete bad.accessBasis.provenance.sourceUrl;
  assert.ok(validateHeritageDataset({pois: [bad], connections: []}, getProjectValidationContext()).some(i => i.field === "accessBasis"));
});
test("official E/K: inherited access is separate in report counts and provenance", () => {
  const result = generateJourneyFromDataset(preferences, dataset);
  const report = buildJourneyReport(result, dataset)!;
  assert.equal(report.confidence.dataQuality.byField.inheritedSiteAccess.verified, 2);
  assert.equal(report.confidence.dataQuality.byField.operatingHours.verified, 9);
  assert.equal(report.confidence.dataQuality.byField.operatingHours.unknown, 1); // Museum only.
  const lions = report.selection.stops.find(p => p.poiId === "petra-temple-of-winged-lions")!;
  assert.ok(lions.confidence.accessEvidence);
  assert.ok(lions.confidence.monumentEvidence);
  assert.deepEqual(lions.confidence.operatingSources.map(s => s.kind), ["site-hours"]);
  assert.deepEqual(result.operational.unverifiedStopIds, ["petra-museum"]);
});
test("official museum remains unresolved rather than inheriting park hours by proximity", () => {
  const museum = poi("petra-museum");
  assert.equal(museum.availability.value, null);
  assert.equal(museum.accessBasis, undefined);
  const day = resolveStopAvailability(museum, preferences.visitDate, dataset.siteAccess);
  assert.ok(day.status === "within-operating-window" && day.basis === "site-only");
});
test("official F: all 13 verified points match named source pins, no aggregate Royal Tombs point invented", () => {
  assert.equal(Object.keys(petraOfficialMapPoints).length, 13);
  for (const [id, source] of Object.entries(petraOfficialMapPoints)) {
    const coordinate = poi(id).coordinates;
    assert.deepEqual(coordinate.value, {latitude: source.latitude, longitude: source.longitude});
    assert.equal(coordinate.provenance.sourceUrl, PETRA_MAP_SOURCE);
    assert.ok(coordinate.provenance.notes?.includes(source.label));
  }
  assert.equal(officialMapCoordinate("petra-royal-tombs"), undefined);
  assert.equal(poi("petra-royal-tombs").coordinates.provenance.confidence, "demo");
  const bad = structuredClone(poi("petra-treasury"));
  delete bad.coordinates.provenance.sourceUrl;
  assert.ok(validateHeritageDataset({pois: [bad], connections: []}, getProjectValidationContext()).some(i => i.field === "coordinates"));
});
test("official G/H/I: trail facts never verify segment time, path geometry or monument dwell time", () => {
  assert.equal(petraConnections.filter(c => c.relationship.provenance.confidence === "verified").length, 9);
  assert.ok(petraConnections.every(c => c.travelMinutes.provenance.confidence === "demo"));
  assert.ok(petraPOIs.every(p => p.visitDuration.provenance.confidence === "demo"));
  assert.deepEqual(petraRouteGeometries, []);
  assert.equal(petraTrails[0].oneWayDistanceKm.value, 3.9);
  assert.equal(petraTrails[0].publishedDuration?.value, "1.30 - 1.45 Hours/Non-stop");
  assert.equal(petraTrails[1].publishedDuration?.value, "1.30 - 1.45");
  assert.deepEqual(petraTrails[1].publishedDistanceClaims?.map(c => c.km), [2, 1.6]);
  assert.equal(petraTrails[1].oneWayDistanceKm.value, null);
  assert.ok(petraTrails.every(t => t.duration.value === null)); // No ambiguous numeric interpretation.
});
test("official baseline: entry-aware standard and late-start schedules include access", () => {
  const standard = generateJourneyFromDataset(preferences, dataset);
  assert.equal(standard.stops.length, 12); assert.equal(standard.totalJourneyMinutes, 406);
  assert.equal(standard.totalTravelMinutes, 106); assert.equal(standard.totalWaitMinutes, 0);
  assert.equal(standard.availableMinutes - standard.totalJourneyMinutes, 74);
  const late = generateJourneyFromDataset({...preferences, startTime: "15:11", interests: ["adventure", "architecture"]}, dataset);
  assert.deepEqual(late.stops.map(p => p.poiId), ["petra-djinn-blocks", "petra-obelisk-tomb", "petra-siq", "petra-street-of-facades"]);
  assert.equal(late.totalJourneyMinutes, 106); assert.equal(late.endTime?.time, "16:57");
});
test("official L/M: approved admission repair and verified budget failure remain 1/50/90", () => {
  for (const [visitorCategory, overnight, expected] of [["jordanian", "yes", 1], ["international", "yes", 50], ["international", "no", 90]] as const) {
    const pricingEligibility = {residentInJordan: "no", temporaryPassportHolder: "no", arabNationality: "no", staysOvernightInJordan: overnight} as const;
    const input = {...preferences, visitorCategory, pricingEligibility};
    const result = generateJourneyFromDataset(input, dataset);
    assert.equal(result.cost.verifiedSubtotalJOD, expected);
    assert.equal(result.cost.lines.length, 1);
    assert.equal(buildJourneyReport(result, dataset)?.cost.unconfirmedItems.length, 0);
    if (visitorCategory === "international") {
      const low = generateJourneyFromDataset({...input, budgetJOD: 20}, dataset);
      assert.equal(low.failure?.primaryReason.code, "VERIFIED_BUDGET_EXCEEDED");
    }
  }
});
test("official N: all six production GLBs match approved byte hashes", () => {
  const hashes: Record<string, string> = {
    treasury: "53094F4B504F615C37F967934F6135F829905777525568C810A87036990D8FE9",
    monastery: "1FEFFDF05EAE23E8F893D1191198A19B733A9834F2FFB033DA14E96E35679BED",
    "royal-tombs": "CD890CCAEB7F72416CC3AF57922D2BF5DDE1A93D6A273FB6972773CD655D75E2",
    theatre: "6EE45BCB115398A46936551567461AE45779AE003B77EE5C3F3AEE8E3EE855A2",
    "great-temple": "24953D30E790E0F72DA6FA33602D568AF858C0D8E236C19446AF60F6D94CF53D",
    "qasr-al-bint": "CE53AB05FB4E22F0DCC5417D58F75F991DC0DD94E10E493633D38E5C76E3D4F2",
  };
  for (const [name, sha] of Object.entries(hashes)) assert.equal(createHash("sha256").update(readFileSync("public/models/petra/" + name + ".glb")).digest("hex").toUpperCase(), sha, name);
});


test("official summer edges: monument hours constrain the wider site window without changing selection logic", () => {
  const summer = {...preferences, visitDate: "2026-07-15", interests: ["adventure", "architecture"] as JourneyPreferences["interests"]};
  const early = generateJourneyFromDataset({...summer, startTime: "06:00"}, dataset);
  assert.equal(early.stops[0].poiId, "petra-djinn-blocks");
  assert.equal(early.stops[0].visitStartTime.time, "06:30");
  assert.equal(early.totalWaitMinutes, 24);
  const evening = generateJourneyFromDataset({...summer, startTime: "17:00"}, dataset);
  assert.ok(!evening.stops.some(s => s.poiId === "petra-monastery"));
  assert.deepEqual(evening.stops.map(s => s.poiId), ["petra-street-of-facades"]);
  assert.equal(evening.totalJourneyMinutes, 46);
});