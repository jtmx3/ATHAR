import type { Journey3DStop, Journey3DViewModel, LocalPosition3D } from "../spatial/journey-3d-view-model";
import { getJourneyLandmarkAssets, getLandmarkAsset } from "./petra-landmark-assets";

export type CameraShot = { position: LocalPosition3D; target: LocalPosition3D };
export type CinematicStop = { stop: Journey3DStop; shot: CameraShot; isolateMarker: boolean };
const add = (a: LocalPosition3D, b: LocalPosition3D): LocalPosition3D => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Include renderer-only display zones without changing journey positions or route framing data. */
export function journeyVisualRadius(model: Journey3DViewModel): number {
  return getJourneyLandmarkAssets(model).reduce((radius, { asset, position }) => {
    const anchor = add(position, asset.alignment.position);
    // Rotation preserves the normalized horizontal bounding-circle radius.
    const footprintRadius = Math.max(...asset.alignment.scale) / Math.SQRT2;
    return Math.max(radius, Math.hypot(
      anchor[0] - model.framing.center[0], anchor[2] - model.framing.center[2],
    ) + footprintRadius);
  }, model.framing.radius);
}

/** North-aligned overview; fit the attached map footprint to the current viewport. */
export function overviewShot(model: Journey3DViewModel, aspect = 1): CameraShot {
  const footprints = model.stops.map(stop => ({ position: stop.position, radius: 0.8 }));
  for (const { asset, position } of getJourneyLandmarkAssets(model)) {
    footprints.push({ position: add(position, asset.alignment.position),
      radius: Math.max(...asset.alignment.scale) / Math.SQRT2 });
  }
  for (const connection of model.connections) for (const position of connection.points) {
    footprints.push({ position, radius: 0 });
  }
  if (!footprints.length) return { position: [0, 8, 6], target: model.framing.center };
  const minX = Math.min(...footprints.map(p => p.position[0] - p.radius));
  const maxX = Math.max(...footprints.map(p => p.position[0] + p.radius));
  const minZ = Math.min(...footprints.map(p => p.position[2] - p.radius));
  const maxZ = Math.max(...footprints.map(p => p.position[2] + p.radius));
  const target: LocalPosition3D = [(minX + maxX) / 2, 0, (minZ + maxZ) / 2];
  const halfFovTangent = Math.tan(48 * Math.PI / 360); // Matches Canvas's vertical FOV.
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const distance = Math.max(8,
    (maxX - minX) / (2 * halfFovTangent * safeAspect),
    (maxZ - minZ) / (2 * halfFovTangent)) * 1.55;
  // Scenic perspective overview showing sky and canyon mesas; positive Z keeps north at the top.
  return { position: add(target, [0, distance * 0.42, distance * 0.91]), target };
}

/** Renderer-only framing; asset alignment and source coordinates are never changed. */
export function stopShot(stop: Journey3DStop, cinematic = true): CameraShot {
  const asset = getLandmarkAsset(stop.poiId);
  const anchor = asset ? add(stop.position, asset.alignment.position) : stop.position;
  const framing = cinematic ? asset?.cinematic : asset?.manual;
  const target = add(anchor, framing?.lookAtOffset ?? [0, asset ? asset.alignment.scale[1] / 2 : 0.7, 0]);
  return { target, position: add(target, framing?.cameraOffset ?? [4, 5, 6]) };
}

/** Preserve model array order and original stop numbers, including gaps for unplaced stops. */
export function buildCinematicSequence(model: Journey3DViewModel): CinematicStop[] {
  return model.stops
    .filter((stop) => stop.position.length === 3 && stop.position.every(Number.isFinite))
    .map((stop) => ({ stop, shot: stopShot(stop), isolateMarker: getLandmarkAsset(stop.poiId)?.cinematic?.isolateMarker ?? false }));
}

export type PlaybackState = {
  status: "idle" | "playing" | "paused" | "completed";
  phase: "overview" | "travel" | "hold";
  index: number;
  run: number;
};
export type PlaybackEvent = "play" | "pause" | "resume" | "restart" | "exit" | "advance" | "skip-next" | "skip-previous";
export const initialPlayback: PlaybackState = { status: "idle", phase: "overview", index: 0, run: 0 };
export const CINEMATIC_DISCLOSURE = "Cinematic transitions visualize journey order; exact walking paths are not yet verified.";
export const HOLD_SECONDS = 3;

export function movementSeconds(phase: PlaybackState["phase"], reducedMotion: boolean): number {
  return reducedMotion ? 0 : phase === "overview" ? 1.8 : 2.8;
}

export function transitionPlayback(state: PlaybackState, event: PlaybackEvent, count: number): PlaybackState {
  if (event === "exit" || count === 0) return { ...initialPlayback, run: state.run };
  if (event === "play" || event === "restart") return { status: "playing", phase: "overview", index: 0, run: state.run + 1 };
  if (event === "pause" && state.status === "playing") return { ...state, status: "paused" };
  // Reapproach after a paused orbit before resuming a stop's dwell.
  if (event === "resume" && state.status === "paused") return { ...state, status: "playing", phase: state.phase === "hold" ? "travel" : state.phase };
  // Presentation-only skipping within the existing order; never reorders or adds stops.
  if (event === "skip-next" && state.status === "playing") {
    if (state.phase === "overview") return { ...state, phase: "travel", index: 0 };
    return state.index + 1 >= count ? state : { ...state, phase: "travel", index: state.index + 1 };
  }
  if (event === "skip-previous" && state.status === "playing") {
    if (state.phase === "overview") return state;
    return state.index === 0 ? { ...state, phase: "overview", index: 0 } : { ...state, phase: "travel", index: state.index - 1 };
  }
  if (event !== "advance" || state.status !== "playing") return state;
  if (state.phase === "overview") return { ...state, phase: "travel" };
  if (state.phase === "travel") return { ...state, phase: "hold" };
  if (state.index + 1 >= count) return { ...state, status: "completed" };
  return { ...state, index: state.index + 1, phase: "travel" };
}
