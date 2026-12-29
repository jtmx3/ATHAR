import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCustomizedJourney, MANUAL_SELECTION_REASON } from "./custom-journey";
import { generateJourneyFromDataset } from "./engine/generate-journey";
import { buildInterpretationLookup } from "./interpretation";
import { petraConnections, petraOperations, petraPOIs, petraPricing, petraRouteGeometries } from "./petra-data";
import { petraEntryConnections, petraEntryPoint } from "./petra-entry";
import { buildJourneySpatialView } from "./spatial/journey-spatial-view";
import type { JourneyPreferences } from "@/types/journey";

const prefs: JourneyPreferences = {
  destination: "petra",
  visitorCategory: "jordanian",
  visitDate: "2026-12-30",
  startTime: "09:00",
  availableMinutes: 120,
  interests: ["history"],
  budgetJOD: 10,
};

function makeBase() {
  const result = generateJourneyFromDataset(prefs, {
    pois: petraPOIs,
    connections: petraConnections,
    pricing: petraPricing,
    siteAccess: petraOperations.siteAccess,
    entryPoint: petraEntryPoint,
    entryConnections: petraEntryConnections,
  });
  assert.equal(result.status, "success");
  const spatialView = buildJourneySpatialView(result, {
    pois: petraPOIs,
    connections: petraConnections,
    routeGeometries: petraRouteGeometries,
  });
  const interpretations = buildInterpretationLookup(petraPOIs, result.stops.map((s) => s.poiId));
  return { result, spatialView, interpretations };
}

test("buildCustomizedJourney returns base result unchanged when order matches", () => {
  const { result, spatialView, interpretations } = makeBase();
  const bundle = buildCustomizedJourney({
    baseResult: result,
    preferences: prefs,
    orderedPoiIds: result.stops.map((s) => s.poiId),
    baseSpatialView: spatialView,
    baseInterpretations: interpretations,
    baseVisitDurationConfidence: {},
  });
  assert.equal(bundle.isCustomized, false);
  assert.equal(bundle.result.stops.length, result.stops.length);
});

test("buildCustomizedJourney allows adding, swapping, and reordering Petra landmarks", () => {
  const { result, spatialView, interpretations } = makeBase();
  const customIds = ["petra-siq", "petra-treasury", "petra-monastery"];
  const bundle = buildCustomizedJourney({
    baseResult: result,
    preferences: prefs,
    orderedPoiIds: customIds,
    baseSpatialView: spatialView,
    baseInterpretations: interpretations,
    baseVisitDurationConfidence: {},
  });

  assert.equal(bundle.isCustomized, true);
  assert.deepEqual(bundle.result.stops.map((s) => s.poiId), customIds);
  assert.equal(bundle.result.stops[0].order, 1);
  assert.equal(bundle.result.stops[2].order, 3);
  assert.equal(bundle.result.stops[2].selectionReason, MANUAL_SELECTION_REASON);
  assert.ok(bundle.result.totalJourneyMinutes > 120);
  assert.equal(bundle.exceedsAvailableTime, true);
  assert.ok(bundle.spatialView);
  assert.equal(bundle.spatialView!.stops.length, 3);
  assert.ok(bundle.result.entryAccess);
});
