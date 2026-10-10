import { isKnown, type EntryPoint, type HeritagePOI, type POIConnection, type POIId } from "../types";
import type { RouteLeg } from "./types";

/**
 * Replaceable routing boundary. A future GIS/PostGIS router only needs to
 * implement this interface; JourneyResult consumers do not change.
 */
export type RoutePlanner = {
  entryPoint?: EntryPoint;
  entryWaitMinutes: number;
  route(fromPOIId: POIId, toPOIId: POIId): RouteLeg | null;
  unusableConnectionIds: string[];
};

type Edge = { to: number; minutes: number; connectionId: string };

/**
 * Shortest travel time over the connection dataset only (Dijkstra).
 * Straight-line distance is never used. Connections with UNKNOWN travel time or
 * missing endpoints are ignored and reported, never invented.
 * Ties resolve to the lowest dataset index, so results are deterministic.
 */
export function createConnectionRoutePlanner(
  pois: Pick<HeritagePOI, "id">[],
  connections: POIConnection[],
  entryPoint?: EntryPoint,
  entryWaitMinutes = 0,
): RoutePlanner {
  pois = entryPoint ? [entryPoint, ...pois] : pois;
  const indexById = new Map(pois.map((poi, index) => [poi.id, index]));
  const adjacency: Edge[][] = pois.map(() => []);
  const unusableConnectionIds: string[] = [];

  for (const connection of connections) {
    const from = indexById.get(connection.fromPOIId);
    const to = indexById.get(connection.toPOIId);
    const minutes = isKnown(connection.travelMinutes) ? connection.travelMinutes.value : null;
    if (
      from === undefined ||
      to === undefined ||
      from === to ||
      minutes === null ||
      !Number.isFinite(minutes) ||
      minutes < 0
    ) {
      unusableConnectionIds.push(connection.id);
      continue;
    }
    adjacency[from].push({ to, minutes, connectionId: connection.id });
    if (connection.bidirectional) {
      adjacency[to].push({ to: from, minutes, connectionId: connection.id });
    }
  }
  for (const edges of adjacency) {
    edges.sort((a, b) => a.to - b.to || a.connectionId.localeCompare(b.connectionId));
  }

  const treeCache = new Map<number, ReturnType<typeof shortestPathTree>>();

  function shortestPathTree(source: number) {
    const distance = pois.map(() => Number.POSITIVE_INFINITY);
    const previous: ({ node: number; connectionId: string } | null)[] = pois.map(() => null);
    const settled = pois.map(() => false);
    distance[source] = 0;

    for (;;) {
      let current = -1;
      for (let node = 0; node < pois.length; node++) {
        if (!settled[node] && Number.isFinite(distance[node])) {
          if (current === -1 || distance[node] < distance[current]) current = node;
        }
      }
      if (current === -1) break;
      settled[current] = true;
      for (const edge of adjacency[current]) {
        const candidate = distance[current] + edge.minutes;
        if (candidate < distance[edge.to]) {
          distance[edge.to] = candidate;
          previous[edge.to] = { node: current, connectionId: edge.connectionId };
        }
      }
    }
    return { distance, previous };
  }

  return {
    entryPoint,
    entryWaitMinutes,
    unusableConnectionIds,
    route(fromPOIId, toPOIId) {
      const from = indexById.get(fromPOIId);
      const to = indexById.get(toPOIId);
      if (from === undefined || to === undefined || from === to) return null;

      let tree = treeCache.get(from);
      if (!tree) {
        tree = shortestPathTree(from);
        treeCache.set(from, tree);
      }
      if (!Number.isFinite(tree.distance[to])) return null;

      const poiPath: POIId[] = [];
      const connectionIds: string[] = [];
      let node = to;
      while (node !== from) {
        const step = tree.previous[node];
        if (!step) return null;
        poiPath.push(pois[node].id);
        connectionIds.push(step.connectionId);
        node = step.node;
      }
      poiPath.push(pois[from].id);

      return {
        fromPOIId,
        toPOIId,
        minutes: tree.distance[to],
        poiPath: poiPath.reverse(),
        connectionIds: connectionIds.reverse(),
      };
    },
  };
}
