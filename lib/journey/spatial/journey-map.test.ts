import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JourneyPreferences } from "@/types/journey";
import { generateJourneyFromDataset } from "../engine/generate-journey";
import type { JourneyDataset, JourneyResult } from "../engine/types";
import { buildInterpretationLookup, toStopInterpretation } from "../interpretation";
import {
  petraConnections,
  petraOperations,
  petraPOIs,
  petraPricing,
  petraRouteGeometries,
} from "../petra-data";
import type { HeritagePOI, KnownProvenance, RouteGeometry } from "../types";
import {
  APPROXIMATE_POSITIONS_LABEL,
  VISUAL_CONNECTION_LABEL,
  buildJourneyMapModel,
} from "./journey-map-model";
import { buildJourneySpatialView, type SpatialDataset } from "./journey-spatial-view";

const engineDataset: JourneyDataset = {
  pois: petraPOIs,
  entryPoint: petraEntryPoint, entryConnections: petraEntryConnections, connections: petraConnections,
  pricing: petraPricing,
  siteAccess: petraOperations.siteAccess,
};
const spatialDataset: SpatialDataset = {
  pois: petraPOIs,
  connections: petraConnections,
  routeGeometries: petraRouteGeometries,
};
const preferences: JourneyPreferences = {
  destination: "petra",
  visitorCategory: "jordanian",
  visitDate: "2026-12-01",
  startTime: "09:00",
  availableMinutes: 360,
  interests: ["history", "architecture"],
  budgetJOD: 80,
};

function journey(): JourneyResult {
  const result = generateJourneyFromDataset(preferences, engineDataset);
  assert.equal(result.status, "success");
  assert.ok(result.stops.length >= 3);
  return result;
}

const verified: KnownProvenance = {
  confidence: "verified",
  sourceName: "Test survey",
  sourceUrl: "https://example.org/survey",
  retrievedOn: "2026-09-01",
};

test("map model is built only from JourneySpatialView and keeps journey order", () => {
  const result = journey();
  const view = buildJourneySpatialView(result, spatialDataset);
  // The model builder's only input is the spatial view; no raw dataset is passed.
  assert.equal(buildJourneyMapModel.length, 1);
  const model = buildJourneyMapModel(view);
  assert.deepEqual(
    model.markers.map((m) => [m.order, m.poiId]),
    result.stops.map((s) => [s.order, s.poiId]),
  );
  assert.equal(model.viewport.kind, "bounds");
});

test("missing coordinates do not crash and are reported as unplaced", () => {
  const result = journey();
  const [first, ...rest] = result.stops;
  const pois = petraPOIs.map((poi) =>
    poi.id === first.poiId
      ? { ...poi, coordinates: { value: null, provenance: { confidence: "unknown", sourceName: "none" } } }
      : poi,
  ) as HeritagePOI[];
  const model = buildJourneyMapModel(buildJourneySpatialView(result, { ...spatialDataset, pois }));
  assert.equal(model.markers.length, rest.length);
  assert.deepEqual(model.disclosure.unplacedStopOrders, [first.order]);
  assert.ok(model.connections.every((c) => c.legOrder !== 1), "no link drawn to an unplaced stop");

  const none = buildJourneyMapModel(
    buildJourneySpatialView(result, {
      ...spatialDataset,
      pois: petraPOIs.map((poi) => ({
        ...poi,
        coordinates: { value: null, provenance: { confidence: "unknown", sourceName: "none" } },
      })) as HeritagePOI[],
    }),
  );
  assert.equal(none.markers.length, 0);
  assert.equal(none.viewport.kind, "none");
  assert.equal(none.connections.length, 0);
});

test("a single usable coordinate centres the map instead of fitting bounds", () => {
  const result = journey();
  const keep = result.stops[1].poiId;
  const pois = petraPOIs.map((poi) =>
    poi.id === keep
      ? poi
      : { ...poi, coordinates: { value: null, provenance: { confidence: "unknown", sourceName: "none" } } },
  ) as HeritagePOI[];
  const model = buildJourneyMapModel(buildJourneySpatialView(result, { ...spatialDataset, pois }));
  assert.equal(model.markers.length, 1);
  assert.equal(model.viewport.kind, "single");
});

test("DEMO coordinates stay disclosed", () => {
  const model = buildJourneyMapModel(buildJourneySpatialView(journey(), spatialDataset));
  assert.ok(model.markers.some(m => m.poiId === "petra-royal-tombs" && m.confidence === "demo"));
  assert.ok(model.markers.filter(m => m.poiId !== "petra-royal-tombs").every(m => m.confidence === "verified"));
  assert.equal(model.disclosure.approximatePositions, true);
  assert.match(APPROXIMATE_POSITIONS_LABEL, /approximate/i);
});

test("unknown route geometry is only a disclosed visual connection, never a walking route", () => {
  const model = buildJourneyMapModel(buildJourneySpatialView(journey(), spatialDataset));
  assert.ok(model.connections.length > 0);
  assert.ok(model.connections.every((c) => c.kind === "visual-connection"));
  assert.equal(model.disclosure.hasVisualConnections, true);
  assert.match(VISUAL_CONNECTION_LABEL, /not yet verified/);
  assert.doesNotMatch(VISUAL_CONNECTION_LABEL, /walking route|recommended/i);
});

test("verified route geometry renders as a sourced path", () => {
  const result = journey();
  const leg = result.stops[1].routeFromPrevious;
  assert.ok(leg);
  const geometries: RouteGeometry[] = leg.connectionIds.map((connectionId, i) => ({
    id: `geo-${connectionId}`,
    connectionId,
    path: [
      { latitude: 30.32 + i * 0.001, longitude: 35.45 },
      { latitude: 30.32 + (i + 1) * 0.001, longitude: 35.451 },
    ],
    provenance: verified,
  })) as RouteGeometry[];
  const model = buildJourneyMapModel(
    buildJourneySpatialView(result, { ...spatialDataset, routeGeometries: geometries }),
  );
  const first = model.connections.find((c) => c.legOrder === 1);
  assert.equal(first?.kind, "sourced-path");
  assert.equal(first?.kind === "sourced-path" && first.confidence, "verified");
  assert.ok(model.connections.filter((c) => c.legOrder !== 1).every((c) => c.kind === "visual-connection"));
});

test("UNKNOWN interpretation never becomes generated content", () => {
  const lookup = buildInterpretationLookup(petraPOIs, petraPOIs.map((p) => p.id));
  for (const poi of petraPOIs) {
    if (poi.interpretation.value === null) {
      assert.deepEqual(lookup[poi.id], { status: "unknown" });
    }
  }
  assert.deepEqual(toStopInterpretation(undefined), { status: "unknown" });
  const blank = { ...petraPOIs[0], interpretation: { value: { title: " ", text: "", language: "en" }, provenance: verified } };
  assert.deepEqual(toStopInterpretation(blank as HeritagePOI), { status: "unknown" });
});

test("interpretation provenance survives into the rendered model", () => {
  const poi = {
    ...petraPOIs[0],
    interpretation: {
      value: { title: "Sourced title", text: "Sourced text.", language: "en" },
      provenance: verified,
    },
  } as HeritagePOI;
  const story = toStopInterpretation(poi);
  assert.equal(story.status, "known");
  assert.ok(story.status === "known");
  assert.equal(story.sourceName, verified.sourceName);
  assert.equal(story.sourceUrl, verified.sourceUrl);
  assert.equal(story.retrievedOn, verified.retrievedOn);
  assert.equal(story.confidence, "verified");
});

test("engine output stays deterministic for the map", () => {
  const a = buildJourneyMapModel(buildJourneySpatialView(journey(), spatialDataset));
  const b = buildJourneyMapModel(buildJourneySpatialView(journey(), spatialDataset));
  assert.deepEqual(a, b);
});
