import { petraEntryPoint, petraEntryConnections } from "./petra-entry";
import type { DestinationId } from "@/types/destination";
import type { InterestId } from "@/types/journey";
import {
  petraConnections,
  petraOperations,
  petraPOIs,
  petraPricing,
  petraRouteGeometries,
  petraTrails,
} from "./petra-data";
import type { SpatialDataset } from "./spatial/journey-spatial-view";
import type {
  DestinationOperations,
  DestinationPricing,
  HeritagePOI,
  POIConnection,
  POIId,
  RouteGeometry,
  Trail,
} from "./types";

/*
 * Single entry point for heritage data. Functions are async so the in-repo
 * dataset can later be swapped for a FastAPI/PostgreSQL backend without
 * changing any consumer.
 */

const allPOIs: HeritagePOI[] = [...petraPOIs];
const allConnections: POIConnection[] = [...petraConnections];
const allPricing: DestinationPricing[] = [petraPricing];
const allOperations: DestinationOperations[] = [petraOperations];
const allTrails: Trail[] = [...petraTrails];
const allRouteGeometries: RouteGeometry[] = [...petraRouteGeometries];

/** Path geometry per connection. A connection without a record has UNKNOWN geometry. */
export async function getRouteGeometriesByDestination(
  destinationId: DestinationId,
): Promise<RouteGeometry[]> {
  return allRouteGeometries.filter((geometry) => geometry.destinationId === destinationId);
}

/** Everything buildJourneySpatialView needs for one destination. */
export async function getSpatialDataset(destinationId: DestinationId): Promise<SpatialDataset> {
  const [pois, connections, routeGeometries] = await Promise.all([
    getPOIsByDestination(destinationId),
    getConnectionsByDestination(destinationId),
    getRouteGeometriesByDestination(destinationId),
  ]);
  return { pois, connections, routeGeometries };
}

/** Destination-level operating data (site access hours). Undefined means UNKNOWN. */
export async function getDestinationOperations(
  destinationId: DestinationId,
): Promise<DestinationOperations | undefined> {
  return allOperations.find((operations) => operations.destinationId === destinationId);
}

export async function getTrailsByDestination(destinationId: DestinationId): Promise<Trail[]> {
  return allTrails.filter((trail) => trail.destinationId === destinationId);
}

export async function getAllPOIs(): Promise<HeritagePOI[]> {
  return allPOIs;
}

export async function getPOIsByDestination(
  destinationId: DestinationId,
): Promise<HeritagePOI[]> {
  return allPOIs.filter((poi) => poi.destinationId === destinationId);
}

export async function getPOIById(id: POIId): Promise<HeritagePOI | undefined> {
  return allPOIs.find((poi) => poi.id === id);
}

export async function getPOIsByInterest(
  interestId: InterestId,
  destinationId?: DestinationId,
): Promise<HeritagePOI[]> {
  return allPOIs.filter(
    (poi) =>
      poi.interestTags.includes(interestId) &&
      (destinationId === undefined || poi.destinationId === destinationId),
  );
}

export async function getConnectionsByDestination(
  destinationId: DestinationId,
): Promise<POIConnection[]> {
  return allConnections.filter(
    (connection) => connection.destinationId === destinationId,
  );
}

/** Connections that can be travelled starting from the given POI. */
export async function getConnectionsFromPOI(
  poiId: POIId,
): Promise<POIConnection[]> {
  return allConnections.filter(
    (connection) =>
      connection.fromPOIId === poiId ||
      (connection.bidirectional && connection.toPOIId === poiId),
  );
}

/** Pricing data for a destination. A destination with no record has no known prices. */
export async function getDestinationPricing(
  destinationId: DestinationId,
): Promise<DestinationPricing> {
  return findDestinationPricing(destinationId);
}

/**
 * Synchronous variant for pure planner logic (validation, question flow).
 * Must be replaced by prefetched data if pricing moves to a remote backend.
 */
export function findDestinationPricing(destinationId: DestinationId): DestinationPricing {
  return (
    allPricing.find((pricing) => pricing.destinationId === destinationId) ?? {
      destinationId,
      eligibilityCategories: [],
      visitorCategoryMappings: {},
      rules: [],
    }
  );
}

/** Raw dataset snapshot, used by integrity validation and the internal data page. */
export function getHeritageDataset(): {
  pois: HeritagePOI[];
  connections: POIConnection[];
  pricing: DestinationPricing[];
  operations: DestinationOperations[];
  trails: Trail[];
  routeGeometries: RouteGeometry[];
} {
  return {
    pois: allPOIs,
    connections: allConnections,
    pricing: allPricing,
    operations: allOperations,
    trails: allTrails,
    routeGeometries: allRouteGeometries,
  };
}

/** The only supported Petra MVP entry; no implicit first-stop origin. */
export function getEntryPolicy(destinationId: string) {
  return destinationId === "petra" ? { entryPoint: petraEntryPoint, entryConnections: petraEntryConnections } : {};
}
