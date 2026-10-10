import type { DestinationId } from "@/types/destination";
import type { JourneyResult } from "../engine/types";
import { computeGeoBounds, isValidGeoCoordinates, type GeoBounds } from "../geo";
import {
  weakestConfidence,
  type ConnectionRelationship,
  type DataConfidence,
  type GeoCoordinates,
  type HeritagePOI,
  type KnownConfidence,
  type POIConnection,
  type POIId,
  type RouteGeometry,
} from "../types";

/*
 * Renderer-agnostic projection of a JourneyResult into spatial data.
 * Consumed later by the 2D map and the 3D journey; contains no map-library or
 * scene types. Geographic truth stays WGS 84 latitude/longitude.
 */

export type SpatialDataset = {
  pois: HeritagePOI[];
  connections: POIConnection[];
  routeGeometries: RouteGeometry[];
};

/** A stop's location. UNKNOWN positions carry no coordinates, never a guessed point. */
export type SpatialPosition =
  | {
      status: "known";
      coordinates: GeoCoordinates;
      confidence: KnownConfidence;
      sourceName: string;
      sourceUrl?: string;
    }
  | {
      status: "unknown";
      coordinates: null;
      confidence: "unknown";
      reason: "not-sourced" | "invalid-coordinate" | "poi-missing";
    };

export type JourneySpatialStop = {
  /** 1-based journey order, copied from the JourneyStop. */
  order: number;
  poiId: POIId;
  name: string | null;
  position: SpatialPosition;
};

/** UNKNOWN geometry means renderers may only draw a disclosed visual link, not a path. */
export type SpatialGeometry =
  | { status: "known"; geometryId: string; path: GeoCoordinates[]; confidence: KnownConfidence }
  | { status: "unknown"; path: null; confidence: "unknown" };

/** One connection walked within a leg, oriented in travel direction. */
export type JourneySpatialSegment = {
  connectionId: string;
  fromPoiId: POIId;
  toPoiId: POIId;
  /** True when a bidirectional connection is walked against its stored direction. */
  traversedInReverse: boolean;
  relationship: ConnectionRelationship | null;
  relationshipConfidence: DataConfidence;
  travelMinutes: number | null;
  travelTimeConfidence: DataConfidence;
  geometry: SpatialGeometry;
};

/** Movement between two consecutive stops. A leg may pass through intermediate POIs. */
export type JourneySpatialLeg = {
  /** 1-based; leg N runs from stop N to stop N+1. */
  order: number;
  fromPoiId: POIId;
  toPoiId: POIId;
  /** Every POI walked through, including both endpoints. */
  poiPath: POIId[];
  /** Travel minutes as scheduled by the engine. */
  travelMinutes: number;
  /** Weakest across segments; UNKNOWN when any segment is unknown or none exist. */
  travelTimeConfidence: DataConfidence;
  relationshipConfidence: DataConfidence;
  geometryConfidence: DataConfidence;
  segments: JourneySpatialSegment[];
};

export type JourneySpatialView = {
  destination: DestinationId;
  /** Entry/access is separate from numbered visits; unknown coordinates are never guessed. */
  entry?: { point: JourneyResult["entryPoint"]; access: JourneyResult["entryAccess"]; waitMinutes: number; startTime: JourneyResult["startTime"] };
  stops: JourneySpatialStop[];
  legs: JourneySpatialLeg[];
  /** Bounds of known stop positions; null when fewer than two are usable. */
  bounds: GeoBounds | null;
  /** Weakest confidence among the positions used for `bounds`. */
  boundsConfidence: KnownConfidence | null;
  coverage: {
    stopCount: number;
    knownPositionCount: number;
    unknownPositionCount: number;
    legCount: number;
    legsWithKnownGeometry: number;
  };
};

export { weakestConfidence } from "../types";

function positionOf(poi: HeritagePOI | undefined): SpatialPosition {
  if (!poi) return { status: "unknown", coordinates: null, confidence: "unknown", reason: "poi-missing" };
  const field = poi.coordinates;
  if (field.value === null) {
    return { status: "unknown", coordinates: null, confidence: "unknown", reason: "not-sourced" };
  }
  if (!isValidGeoCoordinates(field.value)) {
    return { status: "unknown", coordinates: null, confidence: "unknown", reason: "invalid-coordinate" };
  }
  return {
    status: "known",
    coordinates: { latitude: field.value.latitude, longitude: field.value.longitude },
    confidence: field.provenance.confidence,
    sourceName: field.provenance.sourceName,
    sourceUrl: field.provenance.sourceUrl,
  };
}

function geometryOf(geometry: RouteGeometry | undefined, reverse: boolean): SpatialGeometry {
  if (!geometry || geometry.path.length < 2 || !geometry.path.every(isValidGeoCoordinates)) {
    return { status: "unknown", path: null, confidence: "unknown" };
  }
  const path = geometry.path.map(({ latitude, longitude }) => ({ latitude, longitude }));
  return {
    status: "known",
    geometryId: geometry.id,
    path: reverse ? path.reverse() : path,
    confidence: geometry.provenance.confidence,
  };
}

export function buildJourneySpatialView(
  result: JourneyResult,
  dataset: SpatialDataset,
): JourneySpatialView {
  const poisById = new Map(dataset.pois.map((poi) => [poi.id, poi]));
  const connectionsById = new Map(dataset.connections.map((c) => [c.id, c]));
  const geometryByConnection = new Map(dataset.routeGeometries.map((g) => [g.connectionId, g]));

  const orderedStops = [...result.stops].sort((a, b) => a.order - b.order);

  const stops: JourneySpatialStop[] = orderedStops.map((stop) => {
    const poi = poisById.get(stop.poiId);
    return { order: stop.order, poiId: stop.poiId, name: poi?.name ?? null, position: positionOf(poi) };
  });

  const legs: JourneySpatialLeg[] = orderedStops.slice(1).map((stop, index) => {
    const previous = orderedStops[index];
    const route = stop.routeFromPrevious;
    const poiPath = route?.poiPath ?? [previous.poiId, stop.poiId];
    const segments: JourneySpatialSegment[] = (route?.connectionIds ?? []).map((connectionId, i) => {
      const fromPoiId = poiPath[i];
      const toPoiId = poiPath[i + 1];
      const connection = connectionsById.get(connectionId);
      const traversedInReverse = connection !== undefined && connection.fromPOIId !== fromPoiId;
      return {
        connectionId,
        fromPoiId,
        toPoiId,
        traversedInReverse,
        relationship: connection?.relationship.value ?? null,
        relationshipConfidence: connection?.relationship.provenance.confidence ?? "unknown",
        travelMinutes: connection?.travelMinutes.value ?? null,
        travelTimeConfidence: connection?.travelMinutes.provenance.confidence ?? "unknown",
        geometry: connection
          ? geometryOf(geometryByConnection.get(connectionId), traversedInReverse)
          : { status: "unknown", path: null, confidence: "unknown" },
      };
    });
    return {
      order: index + 1,
      fromPoiId: previous.poiId,
      toPoiId: stop.poiId,
      poiPath: [...poiPath],
      travelMinutes: stop.travelFromPreviousMinutes,
      travelTimeConfidence: weakestConfidence(segments.map((s) => s.travelTimeConfidence)),
      relationshipConfidence: weakestConfidence(segments.map((s) => s.relationshipConfidence)),
      geometryConfidence: weakestConfidence(segments.map((s) => s.geometry.confidence)),
      segments,
    };
  });

  const knownPositions = stops.flatMap((stop) =>
    stop.position.status === "known" ? [stop.position] : [],
  );
  const bounds = computeGeoBounds(knownPositions.map((position) => position.coordinates));

  return {
    destination: result.destination,
    entry: structuredClone({ point: result.entryPoint, access: result.entryAccess, waitMinutes: result.entryWaitMinutes, startTime: result.startTime }),
    stops,
    legs,
    bounds,
    boundsConfidence: bounds
      ? (weakestConfidence(knownPositions.map((p) => p.confidence)) as KnownConfidence)
      : null,
    coverage: {
      stopCount: stops.length,
      knownPositionCount: knownPositions.length,
      unknownPositionCount: stops.length - knownPositions.length,
      legCount: legs.length,
      legsWithKnownGeometry: legs.filter((leg) => leg.geometryConfidence !== "unknown").length,
    },
  };
}
