import assert from "node:assert/strict";
import { test } from "node:test";
import { buildJourneyMapModel } from "./journey-map-model";
import { petraPOIs } from "../petra-data";
import type { JourneySpatialView } from "./journey-spatial-view";
import {
  buildJourney3DViewModel,
  createGeographicTransform,
  PROTOTYPE_JOURNEY_LAYOUT,
  JOURNEY_3D_CONNECTION_DISCLOSURE,
} from "./journey-3d-view-model";

const view: JourneySpatialView = {
  destination: "petra",
  stops: [
    {
      order: 2,
      poiId: "internal-second",
      name: null,
      position: {
        status: "known",
        coordinates: { latitude: 30.322, longitude: 35.468 },
        confidence: "demo",
        sourceName: "Prototype",
      },
    },
    {
      order: 1,
      poiId: "internal-first",
      name: "First landmark",
      position: {
        status: "known",
        coordinates: { latitude: 30.321, longitude: 35.466 },
        confidence: "demo",
        sourceName: "Prototype",
      },
    },
    {
      order: 3,
      poiId: "internal-missing",
      name: "Missing landmark",
      position: { status: "unknown", coordinates: null, confidence: "unknown", reason: "not-sourced" },
    },
  ],
  legs: [
    {
      order: 1,
      fromPoiId: "internal-first",
      toPoiId: "internal-second",
      poiPath: ["internal-first", "internal-second"],
      travelMinutes: 5,
      travelTimeConfidence: "demo",
      relationshipConfidence: "verified",
      geometryConfidence: "unknown",
      segments: [],
    },
    {
      order: 2,
      fromPoiId: "internal-second",
      toPoiId: "internal-missing",
      poiPath: ["internal-second", "internal-missing"],
      travelMinutes: 5,
      travelTimeConfidence: "demo",
      relationshipConfidence: "verified",
      geometryConfidence: "unknown",
      segments: [],
    },
  ],
  bounds: { south: 30.321, west: 35.466, north: 30.322, east: 35.468 },
  boundsConfidence: "demo",
  coverage: { stopCount: 3, knownPositionCount: 2, unknownPositionCount: 1, legCount: 2, legsWithKnownGeometry: 0 },
};

test("map-shaped layout is deterministic, ordered, and preserves coordinate confidence without changing input", () => {
  const first = buildJourney3DViewModel(view);
  const second = buildJourney3DViewModel(view);
  assert.deepEqual(first, second);
  assert.deepEqual(first.stops.map((stop) => stop.order), [1, 2]);
  assert.ok(Math.hypot(first.stops[0].position[0] - first.stops[1].position[0], first.stops[0].position[2] - first.stops[1].position[2]) >= PROTOTYPE_JOURNEY_LAYOUT.minimumStopSpacing - 1e-9);
  assert.deepEqual(first.stops.map(stop => stop.confidence), ["demo", "demo"]);
  assert.equal(first.disclosure.approximatePositions, true);
});

test("geographic transform has a stable centroid origin and preserves direction", () => {
  const points = [
    { latitude: 30, longitude: 35 },
    { latitude: 30.002, longitude: 35.004 },
  ];
  const transform = createGeographicTransform(points);
  assert.ok(transform);
  assert.ok(Math.abs(transform.origin.latitude - 30.001) < 1e-10);
  assert.ok(Math.abs(transform.origin.longitude - 35.002) < 1e-10);
  const westSouth = transform.toLocal(points[0]);
  const eastNorth = transform.toLocal(points[1]);
  assert.ok(westSouth[0] < eastNorth[0]);
  assert.ok(westSouth[2] > eastNorth[2]);
});

test("unknown map locations are disclosed and omitted without inventing a layout", () => {
  const model = buildJourney3DViewModel(view);
  assert.deepEqual(model.disclosure.unplacedStopOrders, [3]);
  assert.equal(model.stops.find(stop => stop.poiId === "internal-missing")?.confidence, undefined);
  assert.equal(view.stops[2].position.coordinates, null);
  assert.deepEqual(model.connections.map((connection) => connection.legOrder), [1]);
});

test("one-stop journeys are framed safely", () => {
  const model = buildJourney3DViewModel({
    ...view,
    stops: [view.stops[0]],
    legs: [],
    bounds: null,
    coverage: { stopCount: 1, knownPositionCount: 1, unknownPositionCount: 0, legCount: 0, legsWithKnownGeometry: 0 },
  });
  assert.ok(model.stops[0].position.every((coordinate) => coordinate === 0));
  assert.ok(model.framing.radius > 0);
});

test("unknown geometry becomes only an honest visual connection", () => {
  const model = buildJourney3DViewModel(view);
  assert.equal(model.connections[0].kind, "visual-connection");
  assert.equal(model.connections[0].confidence, "unknown");
  assert.equal(model.connections[0].points.length, 2);
  assert.match(JOURNEY_3D_CONNECTION_DISCLOSURE, /not yet verified/);
  assert.doesNotMatch(JOURNEY_3D_CONNECTION_DISCLOSURE, /exact walking route/i);
});

test("fallback labels are visitor-facing and never expose internal IDs", () => {
  const model = buildJourney3DViewModel(view);
  assert.equal(model.stops[1].label, "Stop 2");
  assert.doesNotMatch(model.stops[1].label, /internal-/);
});

test("uniform expansion preserves every Petra pair direction, distance ratio and map coordinates", () => {
  const source: JourneySpatialView = { ...view, stops: petraPOIs.map((poi, index) => ({
    order: index + 1, poiId: poi.id, name: poi.name,
    position: { status: "known", coordinates: poi.coordinates.value!, confidence: "demo", sourceName: "Prototype" },
  })), legs: [] };
  const before = structuredClone(source);
  const map = buildJourneyMapModel(source);
  const model = buildJourney3DViewModel(source);
  // Independent normalized Web Mercator reference; shared code is not the test oracle.
  const project = (p: { latitude: number; longitude: number }) => [
    p.longitude * Math.PI / 180,
    -Math.log(Math.tan(Math.PI / 4 + p.latitude * Math.PI / 360)),
  ];
  let factor: number | undefined;
  for (let i = 0; i < map.markers.length; i++) for (let j = i + 1; j < map.markers.length; j++) {
    const a = project(map.markers[i].position), b = project(map.markers[j].position);
    const dx = b[0] - a[0], dz = b[1] - a[1];
    const actualX = model.stops[j].position[0] - model.stops[i].position[0];
    const actualZ = model.stops[j].position[2] - model.stops[i].position[2];
    const ratio = Math.hypot(actualX, actualZ) / Math.hypot(dx, dz);
    factor ??= ratio;
    assert.ok(Math.abs(ratio / factor - 1) < 1e-8);
    assert.ok(Math.abs(actualX / Math.hypot(actualX, actualZ) - dx / Math.hypot(dx, dz)) < 1e-8);
    assert.ok(Math.abs(actualZ / Math.hypot(actualX, actualZ) - dz / Math.hypot(dx, dz)) < 1e-8);
    assert.ok(Math.hypot(actualX, actualZ) >= PROTOTYPE_JOURNEY_LAYOUT.minimumStopSpacing - 1e-8);
  }
  assert.deepEqual(source, before);
  assert.deepEqual(buildJourneyMapModel(source), map);
  assert.deepEqual(buildJourney3DViewModel(source), model);
  const spanX = Math.max(...model.stops.map(s => s.position[0])) - Math.min(...model.stops.map(s => s.position[0]));
  assert.ok(spanX > 20);
});

test("route endpoints and sourced bends use the same map transform without mutating geography", () => {
  const source = structuredClone(view);
  source.legs[0].geometryConfidence = "verified";
  source.legs[0].segments = [{
    connectionId: "sourced", fromPoiId: "internal-first", toPoiId: "internal-second",
    traversedInReverse: false, relationship: null, relationshipConfidence: "unknown",
    travelMinutes: 5, travelTimeConfidence: "demo",
    geometry: { status: "known", geometryId: "source", confidence: "verified",
      path: [{ latitude: 30.321, longitude: 35.466 }, { latitude: 30.3218, longitude: 35.4668 },
        { latitude: 30.322, longitude: 35.468 }] },
  }];
  const before = structuredClone(source);
  const map = buildJourneyMapModel(source);
  const model = buildJourney3DViewModel(source);
  const transform = createGeographicTransform(map.markers.map(m => m.position))!;
  assert.deepEqual(model.connections[0].points, map.connections[0].path.map(transform.toLocal));
  assert.equal(model.connections[0].kind, "sourced-path");
  assert.equal(model.connections[0].confidence, "verified");
  assert.deepEqual(model.connections[0].points[0], model.stops[0].position);
  assert.deepEqual(model.connections[0].points.at(-1), model.stops[1].position);
  assert.deepEqual(source, before);
  const moved = structuredClone(source);
  moved.stops[0].position = { status: "known", confidence: "verified",
    sourceName: "Test", coordinates: { latitude: 30.323, longitude: 35.469 } };
  assert.notDeepEqual(buildJourney3DViewModel(moved).stops.map(s => s.position), model.stops.map(s => s.position));
});

test("empty, single and coincident map points stay finite without invented spatial relationships", () => {
  assert.equal(createGeographicTransform([]), null);
  assert.deepEqual(buildJourney3DViewModel({ ...view, stops: [], legs: [] }).stops, []);
  const point = { latitude: 30.32, longitude: 35.44 };
  const transform = createGeographicTransform([point, point])!;
  assert.deepEqual(transform.toLocal(point), [0, 0, 0]);
  assert.ok(Number.isFinite(transform.metresToWorld));
});
