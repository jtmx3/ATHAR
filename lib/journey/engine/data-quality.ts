import type { DataConfidence, HeritagePOI, POIConnection } from "../types";
import type {
  ConfidenceCounts,
  CostFeasibility,
  DataQualityField,
  DataQualitySummary,
  JourneyStop,
} from "./types";

function emptyCounts(): ConfidenceCounts {
  return { verified: 0, estimated: 0, demo: 0, unknown: 0 };
}

/**
 * Summarizes the confidence of every data value the journey actually relies on.
 * Each claim is counted separately, so VERIFIED hours never lift the confidence
 * of the DEMO walking times or durations used alongside them.
 */
export function summarizeDataQuality({
  stops,
  poisById,
  connectionsById,
  cost,
}: {
  stops: JourneyStop[];
  poisById: Map<string, HeritagePOI>;
  connectionsById: Map<string, POIConnection>;
  cost: CostFeasibility;
}): DataQualitySummary {
  const byField: Record<DataQualityField, ConfidenceCounts> = {
    siteHours: emptyCounts(),
    operatingHours: emptyCounts(),
    inheritedSiteAccess: emptyCounts(),
    visitDuration: emptyCounts(),
    coordinates: emptyCounts(),
    interpretation: emptyCounts(),
    pricing: emptyCounts(),
    routeRelationship: emptyCounts(),
    routeTravelTime: emptyCounts(),
  };
  const counts = emptyCounts();
  const record = (field: DataQualityField, confidence: DataConfidence) => {
    byField[field][confidence] += 1;
    counts[confidence] += 1;
  };

  for (const line of cost.lines) {
    record("pricing", line.status === "known" ? line.confidence : "unknown");
  }

  const usedConnectionIds = new Set<string>();
  for (const stop of stops) {
    const poi = poisById.get(stop.poiId);
    if (poi) {
      record("visitDuration", poi.visitDuration.provenance.confidence);
      record("coordinates", poi.coordinates.provenance.confidence);
      record("interpretation", poi.interpretation.provenance.confidence);
    }
    const window = stop.availability.status === "within-operating-window" ? stop.availability : null;
    record("siteHours", window?.siteConfidence ?? "unknown");
    if (window?.basis === "inherited-site") record("inheritedSiteAccess", window.siteConfidence ?? "unknown");
    else record("operatingHours", window?.poiConfidence ?? "unknown");
    for (const id of stop.routeFromPrevious?.connectionIds ?? []) usedConnectionIds.add(id);
  }
  for (const id of usedConnectionIds) {
    const connection = connectionsById.get(id);
    if (!connection) continue;
    record("routeRelationship", connection.relationship.provenance.confidence);
    record("routeTravelTime", connection.travelMinutes.provenance.confidence);
  }

  return {
    counts,
    byField,
    usesDemoData: counts.demo > 0,
    hasUnknownData: counts.unknown > 0,
    fullyVerified: counts.estimated + counts.demo + counts.unknown === 0,
  };
}
