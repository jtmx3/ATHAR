import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import type { JourneyPreferences } from "@/types/journey";
import { generateJourneyFromDataset } from "../engine/generate-journey";
import type { JourneyDataset, JourneyResult } from "../engine/types";
import { computeGeoBounds, geoCoordinateIssues, isValidGeoCoordinates } from "../geo";
import {
  petraConnections,
  petraOperations,
  petraPOIs,
  petraPricing,
  petraRouteGeometries,
} from "../petra-data";
import type { HeritagePOI, KnownProvenance, RouteGeometry } from "../types";
import { getProjectValidationContext, validateHeritageDataset } from "../validation";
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
const context = getProjectValidationContext();

const preferences: JourneyPreferences = {
  destination: "petra",
  visitorCategory: "jordanian",
  visitDate: "2026-12-01",
  startTime: "09:00",
  availableMinutes: 360,
  interests: ["history", "architecture"],
  budgetJOD: 80,
};

function successfulJourney(): JourneyResult {
  const result = generateJourneyFromDataset(preferences, engineDataset);
  assert.equal(result.status, "success");
  assert.ok(result.stops.length >= 3, "fixture journey needs several stops");
  return result;
}

const verifiedSource: KnownProvenance = {
  confidence: "verified",
  sourceName: "Test survey",
  sourceUrl: "https://example.org/survey",
  retrievedOn: "2026-09-01",
};

const poiIssues = (poi: HeritagePOI) =>
  validateHeritageDataset({ pois: [poi], connections: [] }, context).filter(
    (issue) => issue.field === "coordinates",
  );

test("1. valid coordinate ranges are accepted, including the extremes", () => {
  for (const point of [
    { latitude: 30.3222, longitude: 35.4693 },
    { latitude: -90, longitude: -180 },
    { latitude: 90, longitude: 180 },
  ]) {
    assert.ok(isValidGeoCoordinates(point));
  }
});

test("2. invalid latitude is rejected", () => {
  assert.match(geoCoordinateIssues({ latitude: 91, longitude: 35 }).join(), /latitude/);
  assert.match(geoCoordinateIssues({ latitude: Number.NaN, longitude: 35 }).join(), /latitude/);
  const poi = { ...petraPOIs[0], coordinates: { ...petraPOIs[0].coordinates, value: { latitude: -95, longitude: 35 } } } as HeritagePOI;
  assert.ok(poiIssues(poi).some((issue) => /latitude/.test(issue.message)));
});

test("3. invalid longitude and malformed coordinates are rejected", () => {
  assert.match(geoCoordinateIssues({ latitude: 30, longitude: 181 }).join(), /longitude/);
  assert.match(geoCoordinateIssues({ latitude: 30, longitude: "35" }).join(), /longitude/);
  assert.ok(geoCoordinateIssues(null).length > 0);
});

test("4. a VERIFIED coordinate requires real provenance", () => {
  const unsourced = {
    ...petraPOIs[0],
    coordinates: {
      value: { latitude: 30.32, longitude: 35.46 },
      provenance: { confidence: "verified", sourceName: "ATHAR prototype placeholder" },
    },
  } as HeritagePOI;
  assert.ok(poiIssues(unsourced).some((issue) => /VERIFIED/.test(issue.message)));

  const sourced = { ...unsourced, coordinates: { value: { latitude: 30.32, longitude: 35.46 }, provenance: verifiedSource } } as HeritagePOI;
  assert.deepEqual(poiIssues(sourced), []);
});

test("5. DEMO coordinates remain allowed and honestly labelled; none are upgraded without a source", () => {
  for (const poi of petraPOIs) {
    if (poi.id === "petra-royal-tombs") assert.equal(poi.coordinates.provenance.confidence, "demo", poi.id);
    else {
      assert.equal(poi.coordinates.provenance.confidence, "verified", poi.id);
      assert.match(poi.coordinates.provenance.sourceUrl!, /visitpetra\.jo\/Maps\/PETRADigitalMapAndroid\.kmz$/);
      assert.equal(poi.coordinates.provenance.retrievedOn, "2026-10-05");
    }
    assert.deepEqual(poiIssues(poi), []);
  }
  assert.deepEqual(validateHeritageDataset({ ...spatialDataset }, context), []);
});

test("6/7. stop order and leg order are preserved", () => {
  const result = successfulJourney();
  const view = buildJourneySpatialView(result, spatialDataset);
  assert.deepEqual(view.stops.map((s) => s.poiId), result.stops.map((s) => s.poiId));
  assert.deepEqual(view.stops.map((s) => s.order), result.stops.map((s) => s.order));
  assert.equal(view.legs.length, result.stops.length - 1);
  view.legs.forEach((leg, index) => {
    assert.equal(leg.order, index + 1);
    assert.equal(leg.fromPoiId, result.stops[index].poiId);
    assert.equal(leg.toPoiId, result.stops[index + 1].poiId);
    assert.equal(leg.travelMinutes, result.stops[index + 1].travelFromPreviousMinutes);
    assert.equal(leg.poiPath[0], leg.fromPoiId);
    assert.equal(leg.poiPath.at(-1), leg.toPoiId);
    leg.segments.forEach((segment, i) => {
      assert.equal(segment.fromPoiId, leg.poiPath[i]);
      assert.equal(segment.toPoiId, leg.poiPath[i + 1]);
    });
  });
});

test("8. coordinate confidence survives projection", () => {
  const view = buildJourneySpatialView(successfulJourney(), spatialDataset);
  for (const stop of view.stops) {
    const poi = petraPOIs.find((p) => p.id === stop.poiId)!;
    assert.equal(stop.position.confidence, poi.coordinates.provenance.confidence);
    assert.deepEqual(stop.position.coordinates, poi.coordinates.value);
  }
});

test("9. travel-time and relationship confidence survive projection", () => {
  const view = buildJourneySpatialView(successfulJourney(), spatialDataset);
  for (const leg of view.legs) {
    assert.ok(leg.segments.length > 0);
    for (const segment of leg.segments) {
      const connection = petraConnections.find((c) => c.id === segment.connectionId)!;
      assert.equal(segment.travelTimeConfidence, connection.travelMinutes.provenance.confidence);
      assert.equal(segment.relationshipConfidence, connection.relationship.provenance.confidence);
    }
    assert.equal(leg.travelTimeConfidence, "demo");
  }
});

test("10. missing geometry does not crash and stays UNKNOWN", () => {
  const view = buildJourneySpatialView(successfulJourney(), spatialDataset);
  for (const leg of view.legs) {
    assert.equal(leg.geometryConfidence, "unknown");
    for (const segment of leg.segments) assert.deepEqual(segment.geometry, { status: "unknown", path: null, confidence: "unknown" });
  }
  assert.equal(view.coverage.legsWithKnownGeometry, 0);

  const failed = generateJourneyFromDataset({ ...preferences, availableMinutes: 15 }, engineDataset);
  const empty = buildJourneySpatialView(failed, spatialDataset);
  assert.deepEqual(empty.stops, []);
  assert.deepEqual(empty.legs, []);
  assert.equal(empty.bounds, null);
});

test("10b. recorded geometry is used, oriented in travel direction", () => {
  const result = successfulJourney();
  const view0 = buildJourneySpatialView(result, spatialDataset);
  const segment = view0.legs[0].segments[0];
  const connection = petraConnections.find((c) => c.id === segment.connectionId)!;
  const path = [
    { latitude: 30.1, longitude: 35.1 },
    { latitude: 30.2, longitude: 35.2 },
  ];
  const geometry: RouteGeometry = {
    id: "test-geometry",
    destinationId: "petra",
    connectionId: connection.id,
    path,
    provenance: verifiedSource,
  };
  const view = buildJourneySpatialView(result, { ...spatialDataset, routeGeometries: [geometry] });
  const projected = view.legs[0].segments[0].geometry;
  assert.equal(projected.status, "known");
  const expected = segment.traversedInReverse ? [...path].reverse() : path;
  assert.deepEqual(projected.path, expected);
});

test("11. an unknown coordinate never becomes a fake coordinate", () => {
  const result = successfulJourney();
  const target = result.stops[1].poiId;
  const pois = petraPOIs.map((poi) =>
    poi.id === target
      ? ({ ...poi, coordinates: { value: null, provenance: { confidence: "unknown", sourceName: "Not yet sourced" } } } as HeritagePOI)
      : poi,
  );
  const view = buildJourneySpatialView(result, { ...spatialDataset, pois });
  const stop = view.stops.find((s) => s.poiId === target)!;
  assert.deepEqual(stop.position, { status: "unknown", coordinates: null, confidence: "unknown", reason: "not-sourced" });
  assert.equal(view.coverage.unknownPositionCount, 1);

  const missing = buildJourneySpatialView(result, { ...spatialDataset, pois: [] });
  assert.ok(missing.stops.every((s) => s.position.status === "unknown" && s.position.coordinates === null));
  assert.equal(missing.bounds, null);
});

test("12. bounds are calculated from usable coordinates only", () => {
  assert.deepEqual(
    computeGeoBounds([
      { latitude: 30.3, longitude: 35.5 },
      { latitude: 30.1, longitude: 35.4 },
      { latitude: 999, longitude: 35.0 },
    ]),
    { south: 30.1, west: 35.4, north: 30.3, east: 35.5 },
  );
  assert.equal(computeGeoBounds([{ latitude: 30.3, longitude: 35.5 }]), null);
  assert.equal(computeGeoBounds([]), null);

  const view = buildJourneySpatialView(successfulJourney(), spatialDataset);
  const lats = view.stops.map((s) => s.position.coordinates!.latitude);
  assert.equal(view.bounds?.south, Math.min(...lats));
  assert.equal(view.bounds?.north, Math.max(...lats));
  assert.equal(view.boundsConfidence, "demo");
});

test("13. no map or 3D library types leak into the Journey Engine", () => {
  const engineDir = join(process.cwd(), "lib/journey/engine");
  for (const file of readdirSync(engineDir).filter((f) => f.endsWith(".ts"))) {
    const source = readFileSync(join(engineDir, file), "utf8");
    assert.doesNotMatch(source, /from\s+["'](leaflet|maplibre-gl|mapbox-gl|three|@react-three\/[^"']+)["']/, file);
    assert.doesNotMatch(source, /spatial\//, `${file} must not depend on the spatial adapter`);
  }
  const result = successfulJourney();
  assert.equal(JSON.stringify(result).includes("latitude"), false);
});

test("14. engine determinism is unchanged and projection is deterministic", () => {
  const a = successfulJourney();
  const b = successfulJourney();
  assert.deepEqual(a, b);
  assert.deepEqual(buildJourneySpatialView(a, spatialDataset), buildJourneySpatialView(b, spatialDataset));
});

test("17. route geometry validation", () => {
  const connection = petraConnections[0];
  const base: RouteGeometry = {
    id: "geo-ok",
    destinationId: "petra",
    connectionId: connection.id,
    path: [
      { latitude: 30.1, longitude: 35.1 },
      { latitude: 30.2, longitude: 35.2 },
    ],
    provenance: verifiedSource,
  };
  const check = (geometries: RouteGeometry[]) =>
    validateHeritageDataset({ pois: petraPOIs, connections: petraConnections, routeGeometries: geometries }, context);

  assert.deepEqual(check([base]), []);
  assert.ok(check([{ ...base, connectionId: "nope" }]).some((i) => /missing connection/.test(i.message)));
  assert.ok(check([{ ...base, path: [base.path[0], { latitude: 30, longitude: 200 }] }]).some((i) => /point 1: invalid longitude/.test(i.message)));
  assert.ok(check([{ ...base, path: [base.path[0]] }]).some((i) => /at least two points/.test(i.message)));
  assert.ok(check([{ ...base, provenance: { confidence: "verified", sourceName: "" } }]).some((i) => /VERIFIED/.test(i.message)));
  assert.ok(check([base, { ...base, id: "geo-two" }]).some((i) => i.field === "routeGeometry.connectionId"));
  assert.ok(check([base, { ...base, connectionId: petraConnections[1].id }]).some((i) => /duplicate ID/.test(i.message)));
  assert.ok(check([{ ...base, id: "Bad ID" }]).some((i) => /malformed ID/.test(i.message)));
});
