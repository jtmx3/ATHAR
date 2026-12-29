import { clockTimeToMinutes, minutesToClockTime } from "@/lib/time";
import type { JourneyPreferences } from "@/types/journey";
import { createConnectionRoutePlanner } from "./engine/routing";
import type { AccessRoute, JourneyResult, JourneyStop, StopAvailability } from "./engine/types";
import { buildInterpretationLookup, type StopInterpretation } from "./interpretation";
import { resolveEffectiveOperatingDay, resolveOperatingDay } from "./operating-hours";
import {
  petraConnections,
  petraOperations,
  petraPOIs,
  petraRouteGeometries,
} from "./petra-data";
import { petraEntryConnections, petraEntryPoint } from "./petra-entry";
import { buildJourneySpatialView, type JourneySpatialView } from "./spatial/journey-spatial-view";
import { isKnown, weakestConfidence, type DataConfidence, type HeritagePOI, type POIId } from "./types";

export const MANUAL_SELECTION_REASON = "Selected manually by visitor";

export type CustomizedJourneyBundle = {
  result: JourneyResult;
  spatialView: JourneySpatialView | null;
  interpretations: Record<POIId, StopInterpretation>;
  visitDurationConfidence: Record<POIId, DataConfidence>;
  isCustomized: boolean;
  exceedsAvailableTime: boolean;
  unroutablePoiIds: POIId[];
};

function availabilityFor(poi: HeritagePOI, visitDate: string): StopAvailability {
  const effective = resolveEffectiveOperatingDay({
    siteAccess: petraOperations.siteAccess,
    poiAvailability: poi.availability,
    accessBasis: poi.accessBasis,
    isoDate: visitDate,
  });
  if (effective.status !== "open") {
    return {
      status: "unverified",
      reason: effective.status === "unknown" ? effective.reason : "availability-unknown",
    };
  }
  return {
    status: "within-operating-window",
    confidence: effective.confidence,
    basis: effective.basis,
    siteConfidence: effective.site.status === "open" ? effective.site.confidence : null,
    poiConfidence: effective.poi.status === "open" ? effective.poi.confidence : null,
    opens: effective.opens,
    closes: effective.closes,
    opensMinutes: effective.opensMinutes,
    closesMinutes: effective.closesMinutes,
  };
}

export function buildCustomizedJourney({
  baseResult,
  preferences,
  orderedPoiIds,
  baseSpatialView,
  baseInterpretations,
  baseVisitDurationConfidence,
}: {
  baseResult: JourneyResult;
  preferences: JourneyPreferences;
  orderedPoiIds: readonly POIId[] | null;
  baseSpatialView: JourneySpatialView | null;
  baseInterpretations: Record<POIId, StopInterpretation>;
  baseVisitDurationConfidence: Record<POIId, DataConfidence>;
}): CustomizedJourneyBundle {
  const defaultIds = baseResult.stops.map((s) => s.poiId);
  const unchanged =
    !orderedPoiIds ||
    orderedPoiIds.length === 0 ||
    (orderedPoiIds.length === defaultIds.length &&
      orderedPoiIds.every((id, idx) => id === defaultIds[idx]));

  if (unchanged || baseResult.status !== "success" || preferences.destination !== "petra") {
    return {
      result: baseResult,
      spatialView: baseSpatialView,
      interpretations: baseInterpretations,
      visitDurationConfidence: baseVisitDurationConfidence,
      isCustomized: false,
      exceedsAvailableTime: baseResult.totalJourneyMinutes > preferences.availableMinutes,
      unroutablePoiIds: [],
    };
  }

  const poisById = new Map(petraPOIs.map((p) => [p.id, p]));
  const dedupedValidIds: POIId[] = [];
  const seen = new Set<string>();
  for (const id of orderedPoiIds) {
    if (!seen.has(id) && poisById.has(id)) {
      seen.add(id);
      dedupedValidIds.push(id);
    }
  }
  if (dedupedValidIds.length === 0) {
    return {
      result: baseResult,
      spatialView: baseSpatialView,
      interpretations: baseInterpretations,
      visitDurationConfidence: baseVisitDurationConfidence,
      isCustomized: false,
      exceedsAvailableTime: baseResult.totalJourneyMinutes > preferences.availableMinutes,
      unroutablePoiIds: [],
    };
  }

  const allConnections = [...petraEntryConnections, ...petraConnections];
  const connectionsById = new Map(allConnections.map((c) => [c.id, c]));
  const baseStopById = new Map(baseResult.stops.map((s) => [s.poiId, s]));
  const startMinutes = clockTimeToMinutes(preferences.startTime) ?? 0;
  const entryDay = resolveOperatingDay(petraOperations.siteAccess, preferences.visitDate);
  const entryWaitMinutes =
    entryDay.status === "open" ? Math.max(0, entryDay.opensMinutes - startMinutes) : 0;

  const planner = createConnectionRoutePlanner(
    petraPOIs,
    allConnections,
    petraEntryPoint,
    entryWaitMinutes,
  );

  let clock = entryWaitMinutes;
  let totalVisitMinutes = 0;
  let totalTravelMinutes = 0;
  let totalWaitMinutes = entryWaitMinutes;
  const unroutablePoiIds: POIId[] = [];
  const stops: JourneyStop[] = [];
  let entryAccess: AccessRoute | null = null;

  for (let i = 0; i < dedupedValidIds.length; i++) {
    const poiId = dedupedValidIds[i];
    const poi = poisById.get(poiId)!;
    const originalStop = baseStopById.get(poiId);
    const origin = i === 0 ? petraEntryPoint.id : dedupedValidIds[i - 1];
    const leg = planner.route(origin, poiId);
    if (!leg) unroutablePoiIds.push(poiId);

    const travel = leg?.minutes ?? 0;
    const arrival = clock + travel;
    const availability = availabilityFor(poi, preferences.visitDate);
    let visitStart = arrival;
    if (availability.status === "within-operating-window") {
      const opensOffset = availability.opensMinutes - startMinutes;
      visitStart = Math.max(arrival, opensOffset);
    }

    const visitMinutes =
      originalStop?.visitMinutes ??
      (isKnown(poi.visitDuration) ? poi.visitDuration.value.recommendedMinutes : 20);
    const departure = visitStart + visitMinutes;
    const waitBeforeVisitMinutes = visitStart - arrival;

    if (i === 0 && leg) {
      const segs = leg.connectionIds
        .map((id) => connectionsById.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      entryAccess = {
        route: leg,
        transitPath: leg.poiPath.map((vid) => ({
          id: vid,
          label: vid === petraEntryPoint.id ? petraEntryPoint.label : (poisById.get(vid)?.name ?? vid),
        })),
        segments: segs,
        travelMinutes: leg.minutes,
        travelTimeConfidence: weakestConfidence(segs.map((s) => s.travelMinutes.provenance.confidence)),
        relationshipConfidence: weakestConfidence(segs.map((s) => s.relationship.provenance.confidence)),
      };
    }

    const matchedInterests = poi.interestTags.filter((tag) =>
      preferences.interests.includes(tag),
    );

    stops.push({
      poiId,
      order: i + 1,
      arrivalOffsetMinutes: arrival,
      visitStartOffsetMinutes: visitStart,
      departureOffsetMinutes: departure,
      arrivalTime: minutesToClockTime(startMinutes + arrival),
      visitStartTime: minutesToClockTime(startMinutes + visitStart),
      departureTime: minutesToClockTime(startMinutes + departure),
      waitBeforeVisitMinutes,
      visitMinutes,
      travelFromPreviousMinutes: travel,
      routeFromPrevious: leg,
      matchedInterests,
      relevanceScore: matchedInterests.length,
      selectionReason: originalStop ? originalStop.selectionReason : MANUAL_SELECTION_REASON,
      availability,
    });

    totalVisitMinutes += visitMinutes;
    totalTravelMinutes += travel;
    totalWaitMinutes += waitBeforeVisitMinutes;
    clock = departure;
  }

  const customizedResult: JourneyResult = {
    ...baseResult,
    stops,
    entryPoint: petraEntryPoint,
    entryWaitMinutes,
    entryAccess,
    endTime: stops.length > 0 ? stops[stops.length - 1].departureTime : null,
    totalVisitMinutes,
    totalTravelMinutes,
    totalWaitMinutes,
    totalJourneyMinutes: clock,
  };

  const spatialView = buildJourneySpatialView(customizedResult, {
    pois: petraPOIs,
    connections: petraConnections,
    routeGeometries: petraRouteGeometries,
  });

  const interpretations = buildInterpretationLookup(
    petraPOIs,
    stops.map((s) => s.poiId),
  );

  const visitDurationConfidence: Record<POIId, DataConfidence> = Object.fromEntries(
    stops.map((s) => [
      s.poiId,
      poisById.get(s.poiId)?.visitDuration.provenance.confidence ?? "demo",
    ]),
  );

  return {
    result: customizedResult,
    spatialView,
    interpretations,
    visitDurationConfidence,
    isCustomized: true,
    exceedsAvailableTime: customizedResult.totalJourneyMinutes > preferences.availableMinutes,
    unroutablePoiIds,
  };
}
