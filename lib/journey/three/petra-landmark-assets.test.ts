import assert from "node:assert/strict";
import { test } from "node:test";
import { petraPOIs } from "../petra-data";
import { buildJourney3DViewModel } from "../spatial/journey-3d-view-model";
import type { JourneySpatialView } from "../spatial/journey-spatial-view";
import {
  getJourneyLandmarkAssets,
  getLandmarkAsset,
  PETRA_TREASURY_ASSET,
  PETRA_MONASTERY_ASSET,
  PETRA_ROYAL_TOMBS_ASSET,
  PETRA_THEATRE_ASSET,
  PETRA_GREAT_TEMPLE_ASSET,
  PETRA_QASR_AL_BINT_ASSET,
  PETRA_SIQ_ASSET,
  PETRA_OBELISK_TOMB_ASSET,
  PETRA_DJINN_BLOCKS_ASSET,
  PETRA_HIGH_PLACE_ASSET,
  PETRA_COLONNADED_STREET_ASSET,
  PETRA_MUSEUM_ASSET,
  PETRA_STREET_OF_FACADES_ASSET,
  PETRA_WINGED_LIONS_ASSET,
} from "./petra-landmark-assets";

function view(ids: string[]): JourneySpatialView {
  return {
    destination: "petra",
    stops: ids.map((poiId, index) => ({
      order: index + 1, poiId, name: poiId,
      position: { status: "known", confidence: "demo", sourceName: "Test prototype", coordinates: { latitude: 30.32 + index * 0.001, longitude: 35.44 } },
    })),
    legs: [], bounds: null, boundsConfidence: null,
    coverage: { stopCount: ids.length, knownPositionCount: ids.length, unknownPositionCount: 0, legCount: 0, legsWithKnownGeometry: 0 },
  };
}

test("Treasury registry matches the canonical Petra dataset ID", () => {
  const treasury = petraPOIs.find((poi) => poi.alternateNames?.includes("Al-Khazneh"));
  assert.ok(treasury);
  assert.equal(PETRA_TREASURY_ASSET.poiId, treasury.id);
  assert.equal(getLandmarkAsset(treasury.id)?.assetPath, "/models/petra/treasury.glb");
});

test("assets are included only for positioned Treasury stops in the current model", () => {
  const model = buildJourney3DViewModel(view(["unregistered-poi", "petra-treasury"]));
  const landmarks = getJourneyLandmarkAssets(model);
  assert.equal(landmarks.length, 1);
  assert.equal(landmarks[0].asset.poiId, "petra-treasury");
  assert.deepEqual(landmarks[0].position, model.stops[1].position);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view(["unregistered-poi"]))), []);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view([]))), []);
  const missingPosition = view(["petra-treasury"]);
  missingPosition.stops[0].position = { status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced" };
  assert.equal(getJourneyLandmarkAssets(buildJourney3DViewModel(missingPosition)).length, 0);
});

test("other and missing POIs retain their markers without fabricated assets", () => {
  const model = buildJourney3DViewModel(view(["unregistered-a", "unregistered-b", "missing-poi"]));
  const before = structuredClone(model);
  assert.deepEqual(getJourneyLandmarkAssets(model), []);
  assert.equal(getLandmarkAsset("missing-poi"), undefined);
  assert.equal(getLandmarkAsset("toString"), undefined);
  assert.deepEqual(model, before);
  assert.equal(model.stops.length, 3);
});

test("alignment is explicit, deterministic and disclosed as prototype", () => {
  assert.deepEqual(PETRA_TREASURY_ASSET.alignment, {
    status: "prototype-visual-alignment", position: [0, 0, -4], rotation: [0, -Math.PI / 3, 0], scale: [4, 4, 4],
    normalization: "center-xz-ground-y-unit-max-dimension",
  });
  const source = view(["petra-treasury", "petra-siq"]);
  const before = structuredClone(source);
  const first = buildJourney3DViewModel(source);
  const snapshot = structuredClone(first);
  const second = buildJourney3DViewModel(source);
  assert.deepEqual(getJourneyLandmarkAssets(first), getJourneyLandmarkAssets(second));
  assert.deepEqual(first, second);
  assert.deepEqual(first, snapshot);
  assert.deepEqual(source, before);
  assert.equal(first.disclosure.approximatePositions, true);
});


test("Monastery maps the existing canonical POI to the approved production asset", () => {
  const monastery = petraPOIs.find((poi) => poi.alternateNames?.includes("Ad Deir"));
  assert.ok(monastery);
  assert.equal(PETRA_MONASTERY_ASSET.poiId, monastery.id);
  assert.equal(getLandmarkAsset(monastery.id), PETRA_MONASTERY_ASSET);
  assert.equal(PETRA_MONASTERY_ASSET.assetPath, "/models/petra/monastery.glb");
  assert.equal(PETRA_MONASTERY_ASSET.alignment.status, "prototype-visual-alignment");
  assert.equal(PETRA_MONASTERY_ASSET.alignment.normalization, "center-xz-ground-y-unit-max-dimension");
});

test("Monastery is eligible only when positioned in the current view model; assets do not mutate journeys", () => {
  const input = buildJourney3DViewModel(view(["petra-treasury", "petra-monastery", "missing-poi"]));
  const before = structuredClone(input);
  assert.deepEqual(getJourneyLandmarkAssets(input).map(({ asset }) => asset.poiId), ["petra-treasury", "petra-monastery"]);
  assert.deepEqual(getJourneyLandmarkAssets(input)[1].position, input.stops[1].position);
  assert.deepEqual(input, before);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view(["unregistered-poi"]))), []);
  const missing = view(["petra-monastery"]);
  missing.stops[0].position = { status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced" };
  assert.equal(getJourneyLandmarkAssets(buildJourney3DViewModel(missing)).length, 0);
  // Eligibility never performs file IO: a missing GLB still leaves every stop and connection available.
  const absentAssetModel = buildJourney3DViewModel(view(["petra-monastery", "missing-poi"]));
  const snapshot = structuredClone(absentAssetModel);
  getJourneyLandmarkAssets(absentAssetModel);
  assert.deepEqual(absentAssetModel, snapshot);
  assert.equal(absentAssetModel.stops.length, 2);
});


test("Royal Tombs RAW test uses the canonical POI and generic positioned-stop eligibility", () => {
  const poi = petraPOIs.find((entry) => entry.name === "Royal Tombs");
  assert.ok(poi);
  assert.equal(PETRA_ROYAL_TOMBS_ASSET.poiId, poi.id);
  assert.equal(getLandmarkAsset(poi.id), PETRA_ROYAL_TOMBS_ASSET);
  assert.equal(PETRA_ROYAL_TOMBS_ASSET.assetPath, "/models/petra/royal-tombs.glb");
  assert.equal(PETRA_ROYAL_TOMBS_ASSET.alignment.status, "prototype-visual-alignment");
  const input = buildJourney3DViewModel(view(["petra-treasury", poi.id, "petra-monastery"]));
  const snapshot = structuredClone(input);
  assert.deepEqual(getJourneyLandmarkAssets(input).map(({ asset }) => asset.poiId), ["petra-treasury", poi.id, "petra-monastery"]);
  assert.deepEqual(input, snapshot);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view(["unregistered-poi"]))), []);
  const absent = view([poi.id]);
  absent.stops[0].position = { status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced" };
  assert.equal(getJourneyLandmarkAssets(buildJourney3DViewModel(absent)).length, 0);
});

test("Theatre canonical RAW asset is eligible only for a positioned stop in the personalized journey", () => {
  const poi = petraPOIs.find((p) => p.category === "theatre");
  assert.ok(poi);
  assert.equal(poi.id, PETRA_THEATRE_ASSET.poiId);
  assert.equal(getLandmarkAsset(poi.id)?.assetPath, "/models/petra/theatre.glb");
  for (const [id, path] of [["petra-treasury", "treasury"], ["petra-monastery", "monastery"], ["petra-royal-tombs", "royal-tombs"]]) {
    assert.equal(getLandmarkAsset(id)?.assetPath, `/models/petra/${path}.glb`);
  }
  const input = buildJourney3DViewModel(view([poi.id, "missing-poi"]));
  const before = structuredClone(input);
  assert.deepEqual(getJourneyLandmarkAssets(input).map(({asset}) => asset.poiId), [poi.id]);
  assert.deepEqual(input, before);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view(["unregistered-poi"]))), []);
  const missing = view([poi.id]);
  missing.stops[0].position = {status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced"};
  assert.equal(getJourneyLandmarkAssets(buildJourney3DViewModel(missing)).length, 0);
});

test("Great Temple uses the canonical POI and only positioned personalized stops own its RAW asset", () => {
  const poi = petraPOIs.find((entry) => entry.alternateNames?.includes("The Great Temple Complex"));
  assert.ok(poi);
  assert.equal(poi.id, PETRA_GREAT_TEMPLE_ASSET.poiId);
  assert.equal(getLandmarkAsset(poi.id), PETRA_GREAT_TEMPLE_ASSET);
  assert.equal(PETRA_GREAT_TEMPLE_ASSET.assetPath, "/models/petra/great-temple.glb");
  for (const [id, path] of [["petra-treasury", "treasury"], ["petra-monastery", "monastery"], ["petra-royal-tombs", "royal-tombs"], ["petra-theatre", "theatre"]]) {
    assert.equal(getLandmarkAsset(id)?.assetPath, `/models/petra/${path}.glb`);
  }
  const input = buildJourney3DViewModel(view([poi.id, "missing-poi"]));
  const before = structuredClone(input);
  assert.deepEqual(getJourneyLandmarkAssets(input).map(({ asset }) => asset.poiId), [poi.id]);
  assert.deepEqual(input, before);
  assert.equal(getLandmarkAsset("missing-poi"), undefined);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view(["unregistered-poi"]))), []);
  const missing = view([poi.id]);
  missing.stops[0].position = { status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced" };
  assert.equal(getJourneyLandmarkAssets(buildJourney3DViewModel(missing)).length, 0);
});

test("real landmarks use small stop-local offsets and remain separated in every personalized Petra subset", () => {
  const real = [PETRA_TREASURY_ASSET, PETRA_MONASTERY_ASSET, PETRA_ROYAL_TOMBS_ASSET, PETRA_THEATRE_ASSET, PETRA_GREAT_TEMPLE_ASSET, PETRA_QASR_AL_BINT_ASSET];
  assert.deepEqual(PETRA_GREAT_TEMPLE_ASSET.alignment.rotation, [0, Math.PI, 0]);
  for (const asset of real) {
    assert.deepEqual(asset.alignment.position, [0, 0, -4]);
    assert.ok(Math.hypot(...asset.alignment.position) <= 4);
  }
  for (let mask = 1; mask < 2 ** petraPOIs.length; mask++) {
    const pois = petraPOIs.filter((_, index) => mask & (1 << index));
    const model = buildJourney3DViewModel({ ...view(pois.map(poi => poi.id)), stops: pois.map((poi, index) => ({ order: index + 1, poiId: poi.id, name: poi.name, position: { status: "known", coordinates: poi.coordinates.value!, confidence: "demo", sourceName: "Prototype" } })) });
    const landmarks = getJourneyLandmarkAssets(model);
    for (const { asset, position } of landmarks) {
      assert.deepEqual(position, model.stops.find(stop => stop.poiId === asset.poiId)!.position);
    }
    for (let i = 0; i < landmarks.length; i++) for (let j = i + 1; j < landmarks.length; j++) {
      const a = landmarks[i], b = landmarks[j];
      const distance = Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2]);
      const radii = (Math.max(...a.asset.alignment.scale) + Math.max(...b.asset.alignment.scale)) / Math.SQRT2;
      assert.ok(distance - radii >= 6.9, `${a.asset.poiId}/${b.asset.poiId}: gap ${distance - radii}`);
    }
  }
});

test("normalized rotated landmarks leave a local gap behind even a selected pillar", () => {
  const bounds: [typeof PETRA_TREASURY_ASSET, number, number][] = [
    [PETRA_TREASURY_ASSET, 3.099, 3.516], [PETRA_MONASTERY_ASSET, 3.749, 4],
    [PETRA_ROYAL_TOMBS_ASSET, 5, 2.484], [PETRA_THEATRE_ASSET, 4, 3.952],
    [PETRA_GREAT_TEMPLE_ASSET, 2.732, 5], [PETRA_QASR_AL_BINT_ASSET, 3.816, 5],
  ];
  const selectedPillarRadius = 0.62 * 1.25;
  for (const [asset, width, depth] of bounds) {
    const yaw = asset.alignment.rotation[1];
    const rotatedDepth = Math.abs(Math.sin(yaw)) * width + Math.abs(Math.cos(yaw)) * depth;
    assert.ok(-asset.alignment.position[2] - rotatedDepth / 2 - selectedPillarRadius >= 0.49);
  }
});


test("Qasr al-Bint RAW registry attaches only to its own sourced stop without changing map layout", () => {
  const poi = petraPOIs.find(p => p.name === "Qasr al-Bint");
  assert.ok(poi);
  const asset = PETRA_QASR_AL_BINT_ASSET;
  assert.equal(poi.id, asset.poiId);
  assert.equal(getLandmarkAsset(poi.id), asset);
  assert.equal(asset.assetPath, "/models/petra/qasr-al-bint.glb");
  assert.deepEqual(asset.alignment, {
    status: "prototype-visual-alignment", position: [0, 0, -4], rotation: [0, Math.PI, 0], scale: [5, 5, 5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  });
  const source = view(["petra-great-temple", poi.id, "petra-treasury"]);
  const sourceBefore = structuredClone(source);
  const input = buildJourney3DViewModel(source);
  const before = structuredClone(input);
  const owned = getJourneyLandmarkAssets(input).find(entry => entry.asset.poiId === poi.id)!;
  assert.deepEqual(owned.position, input.stops[1].position);
  assert.deepEqual(input, before);
  assert.deepEqual(source, sourceBefore);
  assert.deepEqual(buildJourney3DViewModel(source), input);
  assert.deepEqual(getJourneyLandmarkAssets(buildJourney3DViewModel(view(["unregistered-poi"]))), []);
  source.stops[1].position = { status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced" };
  assert.equal(getJourneyLandmarkAssets(buildJourney3DViewModel(source)).some(entry => entry.asset.poiId === poi.id), false);
});

test("all 14 canonical Petra POIs map to valid 3D GLB assets with honest source kinds", () => {
  const generated = [
    PETRA_SIQ_ASSET,
    PETRA_OBELISK_TOMB_ASSET,
    PETRA_DJINN_BLOCKS_ASSET,
    PETRA_HIGH_PLACE_ASSET,
    PETRA_COLONNADED_STREET_ASSET,
    PETRA_MUSEUM_ASSET,
    PETRA_STREET_OF_FACADES_ASSET,
    PETRA_WINGED_LIONS_ASSET,
  ];
  for (const asset of generated) {
    assert.equal(asset.sourceKind, "generated-architectural");
    assert.equal(getLandmarkAsset(asset.poiId), asset);
    assert.match(asset.assetPath, /^\/models\/petra\/[a-z-]+\.glb$/);
    assert.ok(petraPOIs.some((poi) => poi.id === asset.poiId), `Missing POI ${asset.poiId}`);
  }
  for (const poi of petraPOIs) {
    assert.ok(getLandmarkAsset(poi.id), `POI ${poi.id} has no registered 3D asset`);
  }
});
