import type { Journey3DViewModel, LocalPosition3D } from "../spatial/journey-3d-view-model";
import type { POIId } from "../types";

export type LandmarkAsset = {
  poiId: POIId;
  assetPath: string;
  /** Distinguishes real photogrammetry scans from generated architectural 3D models. */
  sourceKind?: "photogrammetry" | "generated-architectural";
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
  sourceKind: "photogrammetry",
  manual: { lookAtOffset: [0, 1.7, 0], cameraOffset: [3.5, 2.3, 6.5] },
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
  sourceKind: "photogrammetry",
  label: "Monastery",
  manual: { lookAtOffset: [0, 0.9, 0], cameraOffset: [4, 1.2, 3] },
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
  sourceKind: "photogrammetry",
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
  sourceKind: "photogrammetry",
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
  sourceKind: "photogrammetry",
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
  sourceKind: "photogrammetry",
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

/* ---------------- Generated architectural PBR 3D landmark reconstructions */

export const PETRA_SIQ_ASSET: LandmarkAsset = {
  poiId: "petra-siq",
  assetPath: "/models/petra/siq.glb",
  sourceKind: "generated-architectural",
  label: "Siq",
  manual: { lookAtOffset: [0, 1.0, 0], cameraOffset: [0.4, 1.35, 6.2] },
  cinematic: { lookAtOffset: [0, 1.0, 0], cameraOffset: [0.4, 1.35, 6.2], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_OBELISK_TOMB_ASSET: LandmarkAsset = {
  poiId: "petra-obelisk-tomb",
  assetPath: "/models/petra/obelisk-tomb.glb",
  sourceKind: "generated-architectural",
  label: "Obelisk Tomb",
  manual: { lookAtOffset: [0, 1.65, 0], cameraOffset: [1.8, 1.4, 6.5] },
  cinematic: { lookAtOffset: [0, 1.65, 0], cameraOffset: [1.8, 1.4, 6.5], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_DJINN_BLOCKS_ASSET: LandmarkAsset = {
  poiId: "petra-djinn-blocks",
  assetPath: "/models/petra/djinn-blocks.glb",
  sourceKind: "generated-architectural",
  label: "Djinn Blocks",
  manual: { lookAtOffset: [0, 1.0, 0], cameraOffset: [2.2, 1.5, 6.0] },
  cinematic: { lookAtOffset: [0, 1.0, 0], cameraOffset: [2.2, 1.5, 6.0], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_HIGH_PLACE_ASSET: LandmarkAsset = {
  poiId: "petra-high-place-of-sacrifice",
  assetPath: "/models/petra/high-place-of-sacrifice.glb",
  sourceKind: "generated-architectural",
  label: "High Place of Sacrifice",
  manual: { lookAtOffset: [0, 1.25, 0], cameraOffset: [2.6, 1.85, 6.2] },
  cinematic: { lookAtOffset: [0, 1.25, 0], cameraOffset: [2.6, 1.85, 6.2], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_COLONNADED_STREET_ASSET: LandmarkAsset = {
  poiId: "petra-colonnaded-street",
  assetPath: "/models/petra/colonnaded-street.glb",
  sourceKind: "generated-architectural",
  label: "Colonnaded Street",
  manual: { lookAtOffset: [0, 0.85, 0], cameraOffset: [-2.8, 1.4, 5.8] },
  cinematic: { lookAtOffset: [0, 0.85, 0], cameraOffset: [-2.8, 1.4, 5.8], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_MUSEUM_ASSET: LandmarkAsset = {
  poiId: "petra-museum",
  assetPath: "/models/petra/petra-museum.glb",
  sourceKind: "generated-architectural",
  label: "Petra Museum",
  manual: { lookAtOffset: [0, 0.85, 0], cameraOffset: [2.4, 1.35, 5.9] },
  cinematic: { lookAtOffset: [0, 0.85, 0], cameraOffset: [2.4, 1.35, 5.9], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_STREET_OF_FACADES_ASSET: LandmarkAsset = {
  poiId: "petra-street-of-facades",
  assetPath: "/models/petra/street-of-facades.glb",
  sourceKind: "generated-architectural",
  label: "Street of Facades",
  manual: { lookAtOffset: [0, 1.15, 0], cameraOffset: [2.0, 1.45, 6.2] },
  cinematic: { lookAtOffset: [0, 1.15, 0], cameraOffset: [2.0, 1.45, 6.2], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
    normalization: "center-xz-ground-y-unit-max-dimension",
  },
};

export const PETRA_WINGED_LIONS_ASSET: LandmarkAsset = {
  poiId: "petra-temple-of-winged-lions",
  assetPath: "/models/petra/temple-of-winged-lions.glb",
  sourceKind: "generated-architectural",
  label: "Temple of the Winged Lions",
  manual: { lookAtOffset: [0, 1.0, 0], cameraOffset: [-2.4, 1.6, 6.0] },
  cinematic: { lookAtOffset: [0, 1.0, 0], cameraOffset: [-2.4, 1.6, 6.0], isolateMarker: true },
  alignment: {
    status: "prototype-visual-alignment",
    position: [0, 0, -4],
    rotation: [0, 0, 0],
    scale: [4.5, 4.5, 4.5],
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
  [PETRA_SIQ_ASSET.poiId, PETRA_SIQ_ASSET],
  [PETRA_OBELISK_TOMB_ASSET.poiId, PETRA_OBELISK_TOMB_ASSET],
  [PETRA_DJINN_BLOCKS_ASSET.poiId, PETRA_DJINN_BLOCKS_ASSET],
  [PETRA_HIGH_PLACE_ASSET.poiId, PETRA_HIGH_PLACE_ASSET],
  [PETRA_COLONNADED_STREET_ASSET.poiId, PETRA_COLONNADED_STREET_ASSET],
  [PETRA_MUSEUM_ASSET.poiId, PETRA_MUSEUM_ASSET],
  [PETRA_STREET_OF_FACADES_ASSET.poiId, PETRA_STREET_OF_FACADES_ASSET],
  [PETRA_WINGED_LIONS_ASSET.poiId, PETRA_WINGED_LIONS_ASSET],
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
  "3D landmark assets use prototype visual alignment, not verified geographic placement. Six landmarks use photogrammetry scans; eight use procedural architectural 3D models.";
