import assert from "node:assert/strict";
import { test } from "node:test";
import { buildJourney3DViewModel, type Journey3DViewModel } from "../spatial/journey-3d-view-model";
import type { JourneySpatialView } from "../spatial/journey-spatial-view";
import { PETRA_TREASURY_ASSET, PETRA_MONASTERY_ASSET, PETRA_ROYAL_TOMBS_ASSET, PETRA_THEATRE_ASSET, PETRA_GREAT_TEMPLE_ASSET, PETRA_QASR_AL_BINT_ASSET } from "./petra-landmark-assets";
import { buildCinematicSequence, initialPlayback, journeyVisualRadius, movementSeconds, overviewShot, stopShot, transitionPlayback, type PlaybackState } from "./cinematic-playback";

function model(ids: string[]): Journey3DViewModel {
  return {
    stops: ids.map((poiId, index) => ({ poiId, order: index + 2, label: poiId, position: [index * 3, 0, index], confidence: "demo" })),
    connections: [], framing: { center: [0, 0, 0], radius: 4 },
    disclosure: { approximatePositions: true, hasVisualConnections: false, unplacedStopOrders: [1] },
  };
}
function complete(ids: string[], reducedMotion = false) {
  const sequence = buildCinematicSequence(model(ids));
  let state = transitionPlayback(initialPlayback, "play", sequence.length);
  const arrivals: string[] = [];
  for (let steps = 0; state.status === "playing" && steps < 50; steps++) {
    if (state.phase !== "hold") assert.ok(movementSeconds(state.phase, reducedMotion) >= 0);
    if (state.phase === "hold") arrivals.push(sequence[state.index].stop.poiId);
    state = transitionPlayback(state, "advance", sequence.length);
  }
  return { state, arrivals };
}

test("cinematic sequence preserves model array order and original stop numbers", () => {
  const input = model(["petra-siq", "petra-treasury", "petra-theatre"]);
  const sequence = buildCinematicSequence(input);
  assert.deepEqual(sequence.map(({ stop }) => stop.poiId), input.stops.map((s) => s.poiId));
  assert.deepEqual(sequence.map(({ stop }) => stop.order), [2, 3, 4]);
  assert.deepEqual(complete(input.stops.map((s) => s.poiId)).arrivals, input.stops.map((s) => s.poiId));
});

test("zero stops stay idle and cannot start, restart or advance", () => {
  assert.deepEqual(buildCinematicSequence(model([])), []);
  for (const event of ["play", "restart", "advance"] as const) assert.equal(transitionPlayback(initialPlayback, event, 0).status, "idle");
});

test("one stop gets overview, approach, dwell and completion", () => {
  let state = transitionPlayback(initialPlayback, "play", 1);
  assert.equal(state.phase, "overview");
  state = transitionPlayback(state, "advance", 1);
  assert.equal(state.phase, "travel");
  state = transitionPlayback(state, "advance", 1);
  assert.equal(state.phase, "hold");
  assert.equal(state.status, "playing");
  state = transitionPlayback(state, "advance", 1);
  assert.equal(state.status, "completed");
  assert.equal(state.index, 0);
});

test("multiple stops finish only after final arrival and dwell", () => {
  const result = complete(["a", "b", "c"]);
  assert.deepEqual(result.arrivals, ["a", "b", "c"]);
  assert.equal(result.state.status, "completed");
  assert.equal(result.state.index, 2);
  assert.deepEqual(transitionPlayback(result.state, "advance", 3), result.state);
});

test("restart returns to overview then first playable stop from every state", () => {
  for (const status of ["playing", "paused", "completed"] as const) {
    const state: PlaybackState = { status, phase: "hold", index: 2, run: 8 };
    const reset = transitionPlayback(state, "restart", 3);
    assert.deepEqual(reset, { status: "playing", phase: "overview", index: 0, run: 9 });
    assert.equal(transitionPlayback(reset, "advance", 3).index, 0);
  }
});

test("pause freezes progression and resume retains the same stop", () => {
  for (const phase of ["overview", "travel", "hold"] as const) {
    const playing: PlaybackState = { status: "playing", phase, index: 1, run: 1 };
    const paused = transitionPlayback(playing, "pause", 3);
    assert.equal(paused.status, "paused");
    assert.deepEqual(transitionPlayback(paused, "advance", 3), paused);
    const resumed = transitionPlayback(paused, "resume", 3);
    assert.equal(resumed.status, "playing");
    assert.equal(resumed.index, 1);
    assert.equal(resumed.phase, phase === "hold" ? "travel" : phase);
  }
});

test("exit releases cinematic state and idle does not advance", () => {
  const state = transitionPlayback(transitionPlayback(initialPlayback, "play", 3), "exit", 3);
  assert.equal(state.status, "idle");
  assert.deepEqual(transitionPlayback(state, "advance", 3), state);
});

test("different personalized journeys produce different playback sequences", () => {
  const a = ["petra-siq", "petra-treasury", "petra-theatre"];
  const b = ["petra-siq", "petra-treasury", "petra-royal-tombs", "petra-great-temple"];
  assert.deepEqual(complete(a).arrivals, a);
  assert.deepEqual(complete(b).arrivals, b);
  assert.notDeepEqual(complete(a).arrivals, complete(b).arrivals);
});

test("landmark framing is resolved by canonical registry ID at any stop index", () => {
  for (const asset of [PETRA_TREASURY_ASSET, PETRA_MONASTERY_ASSET, PETRA_ROYAL_TOMBS_ASSET, PETRA_THEATRE_ASSET, PETRA_GREAT_TEMPLE_ASSET, PETRA_QASR_AL_BINT_ASSET]) for (const ids of [[asset.poiId, "other"], ["other", asset.poiId]]) {
    const input = model(ids);
    const entry = buildCinematicSequence(input).find((s) => s.stop.poiId === asset.poiId)!;
    const framing = asset.cinematic!;
    assert.equal(entry.isolateMarker, framing.isolateMarker);
    assert.deepEqual(entry.shot.target, entry.stop.position.map((v, i) => v + asset.alignment.position[i] + framing.lookAtOffset[i]));
    assert.deepEqual(entry.shot.position, entry.shot.target.map((v, i) => v + framing.cameraOffset[i]));
  }
});

test("unregistered stops get generic framing without assets or marker isolation", () => {
  const [entry] = buildCinematicSequence(model(["unknown-landmark"]));
  assert.equal(entry.isolateMarker, false);
  assert.deepEqual(entry.shot.target, [0, 0.7, 0]);
  assert.ok(entry.shot.position.every(Number.isFinite));
});

test("non-finite render positions are skipped, never repaired with fake coordinates", () => {
  const input = model(["good", "bad"]);
  input.stops[1].position = [NaN, 0, 0];
  assert.deepEqual(buildCinematicSequence(input).map((s) => s.stop.poiId), ["good"]);
  assert.ok(Number.isNaN(input.stops[1].position[0]));
});

test("reduced motion removes flights while preserving every ordered stop and completion", () => {
  assert.equal(movementSeconds("overview", true), 0);
  assert.equal(movementSeconds("travel", true), 0);
  assert.ok(movementSeconds("travel", false) > 0);
  assert.deepEqual(complete(["a", "b", "c"], true), complete(["a", "b", "c"]));
});

test("unknown map locations stay unplaced while playable stop numbers retain their original order", () => {
  const view: JourneySpatialView = {
    destination: "petra", stops: [
      { order: 1, poiId: "missing", name: null, position: { status: "unknown", confidence: "unknown", coordinates: null, reason: "not-sourced" } },
      { order: 2, poiId: "petra-treasury", name: "Treasury", position: { status: "known", confidence: "demo", coordinates: { latitude: 30.32, longitude: 35.44 }, sourceName: "Prototype" } },
    ],
    legs: [], bounds: null, boundsConfidence: null,
    coverage: { stopCount: 2, knownPositionCount: 1, unknownPositionCount: 1, legCount: 0, legsWithKnownGeometry: 0 },
  };
  const first = buildJourney3DViewModel(view);
  const snapshot = structuredClone(first);
  const sequence = buildCinematicSequence(first);
  assert.deepEqual(sequence.map((entry) => entry.stop.order), [2]);
  assert.deepEqual(first.disclosure.unplacedStopOrders, [1]);
  assert.deepEqual(first, snapshot);
  assert.deepEqual(first, buildJourney3DViewModel(view));
  assert.deepEqual(sequence, buildCinematicSequence(buildJourney3DViewModel(view)));
});

test("overview framing is deterministic without modifying the model", () => {
  const input = model(["a", "b"]);
  const before = structuredClone(input);
  assert.deepEqual(overviewShot(input), overviewShot(input));
  assert.deepEqual(input, before);
});


test("Monastery playback keeps order and completion even when the visual asset is unavailable", () => {
  const ids = ["petra-treasury", "petra-monastery", "unknown-landmark"];
  const result = complete(ids);
  assert.deepEqual(result.arrivals, ids);
  assert.equal(result.state.status, "completed");
  assert.equal(result.state.index, 2);
});


test("Royal Tombs playback remains ordered and completes independently of visual asset availability", () => {
  const ids = ["petra-treasury", "petra-royal-tombs", "petra-monastery"];
  assert.deepEqual(complete(ids).arrivals, ids);
  assert.equal(complete(ids).state.status, "completed");
});

test("Royal Tombs full-landmark framing applies to manual selection and cinematic stop five only", () => {
  const input = model(["petra-siq", "petra-treasury", "petra-theatre", "petra-royal-tombs", "petra-monastery"]);
  const before = structuredClone(input);
  const stop = input.stops[3];
  assert.equal(stop.order, 5);
  assert.deepEqual(stopShot(stop, false), stopShot(stop));
  const shot = stopShot(stop);
  assert.ok(shot.position.every((v, i) => Math.abs(v - shot.target[i] - [-3, 0.35, 6.5][i]) < 1e-12));
  assert.ok(PETRA_ROYAL_TOMBS_ASSET.cinematic!.cameraOffset[1] < 0.5);
  assert.deepEqual(PETRA_ROYAL_TOMBS_ASSET.alignment.rotation, [0, Math.PI, 0]);
  for (const other of [input.stops[1], input.stops[4]]) {
    assert.deepEqual(stopShot(other, false), stopShot(other));
  }
  const unregistered = stopShot({ poiId: "unknown-landmark", order: 9, label: "Unknown", position: [0, 0, 0], confidence: "demo" }, false);
  assert.deepEqual(unregistered.position.map((v, i) => v - unregistered.target[i]), [4, 5, 6]);
  assert.deepEqual(input, before);
});
test("Theatre manual and cinematic framing preserve journey order and playback continuation", () => {
  const input = model(["petra-theatre", "unknown-landmark", "petra-treasury"]);
  const before = structuredClone(input);
  assert.deepEqual(stopShot(input.stops[0], false), stopShot(input.stops[0]));
  assert.deepEqual(complete(input.stops.map(s => s.poiId)).arrivals, input.stops.map(s => s.poiId));
  assert.equal(complete(input.stops.map(s => s.poiId)).state.status, "completed");
  assert.deepEqual(input, before);
});

test("Great Temple manual and cinematic framing track its aligned anchor and continue through fallback", () => {
  const ids = ["petra-theatre", "petra-great-temple", "unknown-landmark", "petra-treasury"];
  const input = model(ids);
  const before = structuredClone(input);
  const stop = input.stops[1];
  const shot = stopShot(stop);
  assert.deepEqual(stopShot(stop, false), shot);
  assert.deepEqual(shot.target, stop.position.map((v, i) =>
    v + PETRA_GREAT_TEMPLE_ASSET.alignment.position[i] + PETRA_GREAT_TEMPLE_ASSET.cinematic!.lookAtOffset[i]));
  assert.deepEqual(shot.position, shot.target.map((v, i) =>
    v + PETRA_GREAT_TEMPLE_ASSET.cinematic!.cameraOffset[i]));
  // Playback does not depend on GLB availability; the existing loader handles visual fallback.
  assert.deepEqual(complete(ids).arrivals, ids);
  assert.equal(complete(ids).state.status, "completed");
  assert.deepEqual(input, before);
});

test("attached landmarks retain unified manual/cinematic anchors and overview includes their footprints", () => {
  const assets = [PETRA_TREASURY_ASSET, PETRA_MONASTERY_ASSET, PETRA_ROYAL_TOMBS_ASSET, PETRA_THEATRE_ASSET, PETRA_GREAT_TEMPLE_ASSET, PETRA_QASR_AL_BINT_ASSET];
  const input = model(assets.map(asset => asset.poiId));
  const before = structuredClone(input);
  for (const stop of input.stops) {
    const asset = assets.find(entry => entry.poiId === stop.poiId)!;
    for (const cinematic of [true, false]) {
      const framing = cinematic ? asset.cinematic : asset.manual;
      const shot = stopShot(stop, cinematic);
      assert.deepEqual(shot.target, stop.position.map((v, i) =>
        v + asset.alignment.position[i] + (framing?.lookAtOffset ?? [0, asset.alignment.scale[1] / 2, 0])[i]));
      assert.deepEqual(shot.position, shot.target.map((v, i) =>
        v + (framing?.cameraOffset ?? [4, 5, 6])[i]));
    }
    const anchor = stop.position.map((v, i) => v + asset.alignment.position[i]);
    assert.ok(journeyVisualRadius(input) >= Math.hypot(anchor[0], anchor[2]) + Math.max(...asset.alignment.scale) / Math.SQRT2);
  }
  assert.ok(journeyVisualRadius(input) > input.framing.radius);
  assert.deepEqual(input, before);
  const fallback = model(["unknown-landmark"]);
  assert.equal(journeyVisualRadius(fallback), fallback.framing.radius);
  assert.ok(overviewShot(fallback).position.every(Number.isFinite));
});


test("map-shaped overview fits viewport aspect without changing landmark framing or layout", () => {
  const input = model(["petra-treasury", "other", "petra-theatre"]);
  input.stops[2].position = [100, 0, 5];
  const before = structuredClone(input);
  const narrow = overviewShot(input, 1), wide = overviewShot(input, 2);
  assert.deepEqual(narrow.target, wide.target);
  assert.ok(wide.position[1] < narrow.position[1]);
  assert.equal(narrow.position[0], narrow.target[0]);
  assert.ok(narrow.position[2] > narrow.target[2]);
  assert.deepEqual(overviewShot(input, NaN), narrow);
  assert.deepEqual(input, before);
});


test("Qasr al-Bint manual/cinematic shots follow its stop anchor and fallback-independent playback continues", () => {
  const ids = ["petra-theatre", "petra-qasr-al-bint", "petra-great-temple"];
  const input = model(ids), before = structuredClone(input);
  const stop = input.stops[1], asset = PETRA_QASR_AL_BINT_ASSET;
  assert.deepEqual(asset.manual, { lookAtOffset: [0, 0.75, 0], cameraOffset: [0, 0.6, 7] });
  assert.deepEqual(asset.cinematic, { ...asset.manual, isolateMarker: true });
  const shot = stopShot(stop);
  assert.deepEqual(stopShot(stop, false), shot);
  assert.deepEqual(shot.target, stop.position.map((v, i) => v + asset.alignment.position[i] + asset.manual!.lookAtOffset[i]));
  assert.deepEqual(shot.position, shot.target.map((v, i) => v + asset.manual!.cameraOffset[i]));
  const moved = { ...stop, position: [30, 0, -20] as [number, number, number] };
  assert.deepEqual(stopShot(moved).target, [30, 0.75, -24]);
  assert.deepEqual(complete(ids).arrivals, ids);
  assert.equal(complete(ids).state.status, "completed");
  const sequence = buildCinematicSequence(input);
  assert.equal(sequence[1].isolateMarker, true);
  let state = transitionPlayback(initialPlayback, "play", sequence.length);
  state = { ...state, index: 1, phase: "hold" };
  const paused = transitionPlayback(state, "pause", sequence.length);
  assert.equal(paused.status, "paused");
  const resumed = transitionPlayback(paused, "resume", sequence.length);
  assert.equal(resumed.index, 1);
  assert.equal(resumed.phase, "travel");
  const held = transitionPlayback(resumed, "advance", sequence.length);
  assert.equal(transitionPlayback(held, "advance", sequence.length).index, 2);
  assert.deepEqual(input, before);
});

test("skip events move within the existing order only while playing", () => {
  const count = 3;
  let state = transitionPlayback(initialPlayback, "play", count);
  state = transitionPlayback(state, "skip-next", count);
  assert.deepEqual([state.status, state.phase, state.index], ["playing", "travel", 0]);
  state = transitionPlayback(state, "skip-next", count);
  state = transitionPlayback(state, "skip-next", count);
  assert.equal(state.index, 2);
  assert.equal(transitionPlayback(state, "skip-next", count).index, 2, "never skips past the last stop");
  state = transitionPlayback(state, "skip-previous", count);
  assert.deepEqual([state.phase, state.index], ["travel", 1]);
  state = transitionPlayback(transitionPlayback(state, "skip-previous", count), "skip-previous", count);
  assert.deepEqual([state.phase, state.index], ["overview", 0]);
  assert.deepEqual(transitionPlayback(initialPlayback, "skip-next", count), initialPlayback, "idle ignores skipping");
  const paused = transitionPlayback(transitionPlayback(initialPlayback, "play", count), "pause", count);
  assert.deepEqual(transitionPlayback(paused, "skip-next", count), paused, "paused ignores skipping");
  assert.equal(transitionPlayback(transitionPlayback(initialPlayback, "play", 1), "skip-next", 1).index, 0, "one stop works");
});
