import type { DataConfidence, GeoCoordinates, KnownConfidence, POIId } from "../types";
import { buildJourneyMapModel } from "./journey-map-model";
import type { JourneySpatialView } from "./journey-spatial-view";

export type LocalPosition3D = readonly [x: number, y: number, z: number];

export type Journey3DStop = {
  order: number;
  poiId: POIId;
  label: string;
  position: LocalPosition3D;
  confidence: DataConfidence;
};

export type Journey3DConnection = {
  legOrder: number;
  kind: "sourced-path" | "visual-connection";
  points: LocalPosition3D[];
  confidence: DataConfidence;
};

export type Journey3DViewModel = {
  entry?: JourneySpatialView["entry"];
  stops: Journey3DStop[];
  connections: Journey3DConnection[];
  framing: { center: LocalPosition3D; radius: number };
  disclosure: {
    approximatePositions: boolean;
    hasVisualConnections: boolean;
    unplacedStopOrders: number[];
  };
};

const MERCATOR_RADIUS = 6_378_137;
const MAX_MERCATOR_LATITUDE = 85.0511287798;
const TARGET_MAX_SPAN = 20;
const MIN_FRAME_RADIUS = 4;

export type GeographicTransform = {
  origin: GeoCoordinates;
  metresToWorld: number;
  toLocal: (coordinates: GeoCoordinates) => LocalPosition3D;
};

/** Leaflet's default EPSG:3857 shape: east is +X, north is -Z. */
function projectMapPoint(point: GeoCoordinates): LocalPosition3D {
  const latitude = Math.max(-MAX_MERCATOR_LATITUDE, Math.min(MAX_MERCATOR_LATITUDE, point.latitude));
  const radians = latitude * Math.PI / 180;
  return [MERCATOR_RADIUS * point.longitude * Math.PI / 180, 0,
    -MERCATOR_RADIUS * Math.log(Math.tan(Math.PI / 4 + radians / 2))];
}

/** Stable centroid, one uniform scale, no per-stop rearrangement or source-coordinate mutation. */
export function createGeographicTransform(coordinates: GeoCoordinates[]): GeographicTransform | null {
  if (coordinates.length === 0) return null;
  const origin = {
    latitude: coordinates.reduce((sum, point) => sum + point.latitude, 0) / coordinates.length,
    longitude: coordinates.reduce((sum, point) => sum + point.longitude, 0) / coordinates.length,
  };
  const points = coordinates.map(projectMapPoint);
  const center: LocalPosition3D = [
    points.reduce((sum, point) => sum + point[0], 0) / points.length, 0,
    points.reduce((sum, point) => sum + point[2], 0) / points.length,
  ];
  const span = Math.max(
    Math.max(...points.map(p => p[0])) - Math.min(...points.map(p => p[0])),
    Math.max(...points.map(p => p[2])) - Math.min(...points.map(p => p[2])),
  );
  let closest = Infinity;
  // Non-consecutive neighbors can also collide; one global factor protects both.
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
    const distance = Math.hypot(points[i][0] - points[j][0], points[i][2] - points[j][2]);
    if (distance > 0) closest = Math.min(closest, distance);
  }
  const normalizedScale = span > 0 ? TARGET_MAX_SPAN / span : 1;
  const metresToWorld = Math.max(normalizedScale,
    Number.isFinite(closest) ? PROTOTYPE_JOURNEY_LAYOUT.minimumStopSpacing / closest : 0);
  return {
    origin, metresToWorld,
    toLocal: (point) => {
      const projected = projectMapPoint(point);
      return [(projected[0] - center[0]) * metresToWorld, 0, (projected[2] - center[2]) * metresToWorld];
    },
  };
}

/** Scene units only: never geographic distances or inputs to journey travel time. */
export const PROTOTYPE_JOURNEY_LAYOUT = {
  minimumStopSpacing: 14,
  landmarkMarker: { topRadius: 0.12, radius: 0.16, height: 0.35, labelHeight: 0.7 },
} as const;

export const JOURNEY_3D_POSITION_DISCLOSURE =
  "Map-shaped 3D visualization — spacing is enlarged for readability, not real Petra distances.";
export const JOURNEY_3D_CONNECTION_DISCLOSURE =
  "Schematic connections show journey order — exact walking paths are not yet verified.";

/** Renderer-only expansion of the same marker/path model used by Leaflet. */
export function buildJourney3DViewModel(view: JourneySpatialView): Journey3DViewModel {
  const map = buildJourneyMapModel(view);
  const transform = createGeographicTransform(map.markers.map(marker => marker.position));
  const stops: Journey3DStop[] = transform ? map.markers.map(marker => ({
    order: marker.order, poiId: marker.poiId,
    label: marker.name?.trim() || `Stop ${marker.order}`,
    position: transform.toLocal(marker.position), confidence: marker.confidence,
  })) : [];
  const connections: Journey3DConnection[] = transform ? map.connections.map(connection => ({
    legOrder: connection.legOrder, kind: connection.kind,
    points: connection.path.map(transform.toLocal),
    confidence: connection.kind === "sourced-path" ? connection.confidence : "unknown",
  })) : [];
  const radius = Math.max(MIN_FRAME_RADIUS,
    ...stops.map(stop => Math.hypot(stop.position[0], stop.position[2])),
    ...connections.flatMap(connection => connection.points.map(p => Math.hypot(p[0], p[2]))));
  return {
    entry: view.entry,
    stops, connections, framing: { center: [0, 0, 0], radius },
    disclosure: {
      approximatePositions: true,
      hasVisualConnections: map.disclosure.hasVisualConnections,
      // Like Leaflet, unknown locations are disclosed instead of inventing a map position.
      unplacedStopOrders: [...map.disclosure.unplacedStopOrders],
    },
  };
}
