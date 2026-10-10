import type { Journey3DViewModel, LocalPosition3D } from "../spatial/journey-3d-view-model";
import type { POIId } from "../types";

export type LandmarkAsset = {
  poiId: POIId;
  assetPath: string;
  /** Human-readable loading/failure label; Treasury retains its existing message by default. */
  label?: string;
  /** Optional landmark-specific manual selection framing; other landmarks keep their default shot. */
  manual?: { lookAtOffset: LocalPosition3D; cameraOffset: LocalPosition3D };
  cinematic?: {
    /** Journey-local offsets from the aligned landmark anchor and look-at target. */
    lookAtOffset: LocalPosition3D;
    cameraOffset: LocalPosition3D;
    isolateMarker: boolean;
  };
  alignment: {
    status: "prototype-visual-alignment";
    /** Offset from the journey stop, in normalized journey-local units. */
    position: LocalPosition3D;
    /** Euler angles in radians, applied after centering and grounding the model. */
    rotation: LocalPosition3D;
    /** Scale applied after normalizing the longest model dimension to one unit. */
    scale: LocalPosition3D;
    normalization: "center-xz-ground-y-unit-max-dimension";
  };
};

// PROTOTYPE VISUAL ALIGNMENT — NOT verified geospatial alignment.
// These renderer-only values never change source coordinates or data confidence.
// Every asset sits locally behind its schematic stop marker; spacing belongs to the stop layout.
export const PETRA_TREASURY_ASSET: LandmarkAsset = {
  poiId: "petra-treasury",
  assetPath: "/models/petra/treasury.glb",
  cinematic: { lookAtOffset: [0, 1.7, 0], cameraOffset: [3.5, 2.3, 6.5], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, -Math.PI / 3, 0],
    scale: [4, 4, 4],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

// The approved raw Monastery geometry is reused unchanged. Calibration is visual only.
export const PETRA_MONASTERY_ASSET: LandmarkAsset = {
  poiId: "petra-monastery",
  assetPath: "/models/petra/monastery.glb",
  label: "Monastery",
  cinematic: { lookAtOffset: [0, 0.9, 0], cameraOffset: [4, 1.2, 3], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, Math.PI / 2 + Math.atan2(4, 3), 0],
    scale: [4, 4, 4],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

// Temporary RAW rendering test. Placement is prototype visual calibration only.
export const PETRA_ROYAL_TOMBS_ASSET: LandmarkAsset = {
  poiId: "petra-royal-tombs",
  assetPath: "/models/petra/royal-tombs.glb",
  label: "Royal Tombs",
  // Normalized bounds: 5 x 2.6433 x 2.4830. Keep a full-landmark margin at the 48-degree FOV.
  manual: { lookAtOffset: [0, 1.25, 0], cameraOffset: [-3, 0.35, 6.5] },
  cinematic: { lookAtOffset: [0, 1.25, 0], cameraOffset: [-3, 0.35, 6.5], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, Math.PI, 0],
    scale: [5, 5, 5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

// Verified RAW Theatre, normalized by the generic loader; prototype visual placement only.
export const PETRA_THEATRE_ASSET: LandmarkAsset = {
  poiId: "petra-theatre",
  assetPath: "/models/petra/theatre.glb",
  label: "Theatre",
  manual: { lookAtOffset: [0, 1.1, 0], cameraOffset: [1.5, 1.5, 6] },
  cinematic: { lookAtOffset: [0, 1.1, 0], cameraOffset: [1.5, 1.5, 6], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4, 4, 4],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

// Verified RAW Great Temple; the embedded root transform is preserved by the generic loader.
// Normalized bounds at scale 5: 2.73 x 1.00 x 5.00. Temporary visual placement only.
export const PETRA_GREAT_TEMPLE_ASSET: LandmarkAsset = {
  poiId: "petra-great-temple",
  assetPath: "/models/petra/great-temple.glb",
  label: "Great Temple",
  manual: { lookAtOffset: [0, 0.6, 0], cameraOffset: [0.7, 1.3, 7] },
  cinematic: { lookAtOffset: [0, 0.6, 0], cameraOffset: [0.7, 1.3, 7], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, Math.PI, 0],
    scale: [5, 5, 5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

// Verified RAW Qasr al-Bint; preserve its embedded approximately 180-degree X root rotation.
// Scale 5 gives bounds 3.82 x 1.48 x 5.00. Framing fits the footprint at the 48-degree FOV.
// Embedded CC-BY-NC-4.0 license requires deployment/commercial licensing review.
export const PETRA_QASR_AL_BINT_ASSET: LandmarkAsset = {
  poiId: "petra-qasr-al-bint",
  assetPath: "/models/petra/qasr-al-bint.glb",
  label: "Qasr al-Bint",
  manual: { lookAtOffset: [0, 0.75, 0], cameraOffset: [0, 0.6, 7] },
  cinematic: { lookAtOffset: [0, 0.75, 0], cameraOffset: [0, 0.6, 7], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, Math.PI, 0],
    scale: [5, 5, 5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

const assets: ReadonlyMap<POIId, LandmarkAsset> = new Map([
  [PETRA_TREASURY_ASSET.poiId, PETRA_TREASURY_ASSET],
  [PETRA_MONASTERY_ASSET.poiId, PETRA_MONASTERY_ASSET],
  [PETRA_ROYAL_TOMBS_ASSET.poiId, PETRA_ROYAL_TOMBS_ASSET],
  [PETRA_THEATRE_ASSET.poiId, PETRA_THEATRE_ASSET],
  [PETRA_GREAT_TEMPLE_ASSET.poiId, PETRA_GREAT_TEMPLE_ASSET],
  [PETRA_QASR_AL_BINT_ASSET.poiId, PETRA_QASR_AL_BINT_ASSET],
]);

export function getLandmarkAsset(poiId: POIId): LandmarkAsset | undefined {
  return assets.get(poiId);
}

/** Only positioned stops in the current renderer model can own a landmark. */
export function getJourneyLandmarkAssets(model: Journey3DViewModel) {
  return model.stops.flatMap((stop) => {
    const asset = getLandmarkAsset(stop.poiId);
    return asset ? [{ asset, position: stop.position }] : [];
  });
}

export const LANDMARK_ALIGNMENT_DISCLOSURE =
  "Real landmark assets use prototype visual alignment, not verified geographic placement. Each landmark is anchored locally to its numbered schematic stop.";
