import type { GeoBounds } from "../geo";
import type { GeoCoordinates, KnownConfidence, POIId } from "../types";
import type { JourneySpatialView } from "./journey-spatial-view";

/*
 * Renderer-facing 2D map model derived ONLY from a JourneySpatialView.
 * Contains no map-library types, so any renderer (Leaflet today) can consume it.
 */

export type JourneyMapMarker = {
  order: number;
  poiId: POIId;
  name: string | null;
  position: GeoCoordinates;
  confidence: KnownConfidence;
};

/**
 * - sourced-path:      every segment of the leg has stored route geometry.
 *                      `confidence` says whether that geometry is verified.
 * - visual-connection: no stored geometry. A straight dashed link between
 *                      the two stops, never presented as a walking route.
 */
export type JourneyMapConnection =
  | { legOrder: number; kind: "sourced-path"; path: GeoCoordinates[]; confidence: KnownConfidence }
  | { legOrder: number; kind: "visual-connection"; path: [GeoCoordinates, GeoCoordinates] };

export type JourneyMapViewport =
  | { kind: "none" }
  | { kind: "single"; center: GeoCoordinates }
  | { kind: "bounds"; bounds: GeoBounds };

export type JourneyMapModel = {
  entry?: JourneySpatialView["entry"];
  markers: JourneyMapMarker[];
  connections: JourneyMapConnection[];
  viewport: JourneyMapViewport;
  disclosure: {
    /** True when any displayed position is not VERIFIED. */
    approximatePositions: boolean;
    hasVisualConnections: boolean;
    /** Stop orders that have no usable coordinates and are not drawn. */
    unplacedStopOrders: number[];
  };
};

export const VISUAL_CONNECTION_LABEL = "Visual connection — exact walking path not yet verified.";
export const APPROXIMATE_POSITIONS_LABEL = "Map positions are approximate prototype data.";

export function buildJourneyMapModel(view: JourneySpatialView): JourneyMapModel {
  const markers: JourneyMapMarker[] = [...view.stops]
    .sort((a, b) => a.order - b.order)
    .flatMap((stop) =>
      stop.position.status === "known"
        ? [
            {
              order: stop.order,
              poiId: stop.poiId,
              name: stop.name,
              position: stop.position.coordinates,
              confidence: stop.position.confidence,
            },
          ]
        : [],
    );
  const markerByPoi = new Map(markers.map((marker) => [marker.poiId, marker]));

  const connections: JourneyMapConnection[] = view.legs.flatMap((leg): JourneyMapConnection[] => {
    const allSegmentsHaveGeometry =
      leg.segments.length > 0 && leg.segments.every((segment) => segment.geometry.status === "known");
    if (allSegmentsHaveGeometry && leg.geometryConfidence !== "unknown") {
      const path = leg.segments.flatMap((segment, index) => {
        const points = segment.geometry.path ?? [];
        return index === 0 ? points : points.slice(1);
      });
      return [{ legOrder: leg.order, kind: "sourced-path", path, confidence: leg.geometryConfidence }];
    }
    const from = markerByPoi.get(leg.fromPoiId);
    const to = markerByPoi.get(leg.toPoiId);
    if (!from || !to) return [];
    return [{ legOrder: leg.order, kind: "visual-connection", path: [from.position, to.position] }];
  });

  const viewport: JourneyMapViewport = view.bounds
    ? { kind: "bounds", bounds: view.bounds }
    : markers.length === 1
      ? { kind: "single", center: markers[0].position }
      : { kind: "none" };

  return {
    entry: view.entry,
    markers,
    connections,
    viewport,
    disclosure: {
      approximatePositions: markers.some((marker) => marker.confidence !== "verified"),
      hasVisualConnections: connections.some((c) => c.kind === "visual-connection"),
      unplacedStopOrders: view.stops
        .filter((stop) => stop.position.status !== "known")
        .map((stop) => stop.order),
    },
  };
}
