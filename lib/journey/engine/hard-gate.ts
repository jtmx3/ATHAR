import { minutesToClockTime, type ResolvedClockTime } from "@/lib/time";
import { resolveOperatingDay, resolveEffectiveOperatingDay } from "../operating-hours";
import { isKnown, type EntryPoint, type HeritagePOI, type OperatingSchedule, type POIConnection, type SourcedValue } from "../types";
import type { CostFeasibility, JourneyStop } from "./types";

const isNonNegativeInteger = (value: number) => Number.isInteger(value) && value >= 0;

const sameClock = (a: ResolvedClockTime, b: ResolvedClockTime) =>
  a.time === b.time && a.dayOffset === b.dayOffset;

/**
 * Stage: final hard gate. Re-verifies the assembled journey independently of the
 * stages that built it, including operating windows re-resolved from raw data.
 * Any issue means the result must not be "success".
 */
export function runHardGate({
  entryPoint,
  entryWaitMinutes = 0,
  stops,
  totals,
  availableMinutes,
  startMinutes,
  visitDate,
  cost,
  poisById,
  connectionsById,
  siteAccess,
}: {
  entryPoint?: EntryPoint;
  entryWaitMinutes?: number;
  siteAccess?: SourcedValue<OperatingSchedule>;
  stops: JourneyStop[];
  totals: { visit: number; travel: number; wait: number; journey: number };
  availableMinutes: number;
  startMinutes: number;
  visitDate: string;
  cost: CostFeasibility;
  poisById: Map<string, HeritagePOI>;
  connectionsById: Map<string, POIConnection>;
}): string[] {
  const issues: string[] = [];
  if (!entryPoint || entryPoint.mode !== "visitor-center-main-trail") issues.push("Supported entry point is missing.");

  if (stops.length === 0) issues.push("Journey has no stops.");
  if (totals.journey > availableMinutes) {
    issues.push(`Journey takes ${totals.journey} min but only ${availableMinutes} min are available.`);
  }
  if (totals.journey !== totals.visit + totals.travel + totals.wait) {
    issues.push("Total journey minutes do not equal visit + travel + wait minutes.");
  }
  if (cost.status === "verified-over-budget") issues.push("VERIFIED costs exceed the budget.");

  const entryDay = siteAccess ? resolveOperatingDay(siteAccess, visitDate) : null;
  const expectedEntryWait = entryDay?.status === "open" ? Math.max(0, entryDay.opensMinutes - startMinutes) : 0;
  if (!isNonNegativeInteger(entryWaitMinutes) || entryWaitMinutes !== expectedEntryWait) issues.push("Entry opening wait is inconsistent with site hours.");
  if (entryDay?.status === "closed" || (entryDay?.status === "open" && startMinutes >= entryDay.closesMinutes)) issues.push("Entry is outside the operating window.");
  if (entryPoint && stops.some(stop => poisById.get(stop.poiId)?.destinationId !== entryPoint.destinationId)) issues.push("Entry and selected stops belong to different destinations.");
  const seen = new Set<string>();
  let clock = entryWaitMinutes;
  let visitSum = 0;
  let travelSum = 0;
  let waitSum = entryWaitMinutes;

  stops.forEach((stop, index) => {
    const label = `Stop ${index + 1} (${stop.poiId})`;
    const poi = poisById.get(stop.poiId);
    if (!poi) issues.push(`${label}: unknown POI ID.`);
    if (seen.has(stop.poiId)) issues.push(`${label}: duplicate stop.`);
    seen.add(stop.poiId);

    if (stop.order !== index + 1) issues.push(`${label}: order is not sequential.`);
    for (const [name, value] of [
      ["visit", stop.visitMinutes],
      ["travel", stop.travelFromPreviousMinutes],
      ["arrival", stop.arrivalOffsetMinutes],
      ["wait", stop.waitBeforeVisitMinutes],
    ] as const) {
      if (!isNonNegativeInteger(value)) issues.push(`${label}: invalid ${name} minutes.`);
    }
    if (stop.visitMinutes === 0) issues.push(`${label}: zero visit duration.`);
    if (stop.arrivalOffsetMinutes !== clock + stop.travelFromPreviousMinutes) {
      issues.push(`${label}: arrival offset is inconsistent.`);
    }
    if (stop.visitStartOffsetMinutes !== stop.arrivalOffsetMinutes + stop.waitBeforeVisitMinutes) {
      issues.push(`${label}: visit start offset is inconsistent.`);
    }
    if (stop.departureOffsetMinutes !== stop.visitStartOffsetMinutes + stop.visitMinutes) {
      issues.push(`${label}: departure offset is inconsistent.`);
    }
    if (
      !sameClock(stop.arrivalTime, minutesToClockTime(startMinutes + stop.arrivalOffsetMinutes)) ||
      !sameClock(stop.visitStartTime, minutesToClockTime(startMinutes + stop.visitStartOffsetMinutes)) ||
      !sameClock(stop.departureTime, minutesToClockTime(startMinutes + stop.departureOffsetMinutes))
    ) {
      issues.push(`${label}: clock times do not match offsets.`);
    }

    if (poi) {
      const day = resolveEffectiveOperatingDay({ siteAccess, poiAvailability: poi.availability, accessBasis: poi.accessBasis, isoDate: visitDate });
      if (day.status === "closed") {
        issues.push(`${label}: operating data (${day.closedBy}) shows it closed on ${visitDate}.`);
      } else if (day.status === "open") {
        const visitStart = startMinutes + stop.visitStartOffsetMinutes;
        const visitEnd = startMinutes + stop.departureOffsetMinutes;
        if (visitStart < day.opensMinutes) issues.push(`${label}: visit starts before opening (${day.opens}).`);
        if (visitEnd > day.closesMinutes) issues.push(`${label}: visit ends after closing (${day.closes}).`);
        if (stop.availability.status !== "within-operating-window") {
          issues.push(`${label}: known operating window was not applied.`);
        } else if (
          stop.availability.opensMinutes !== day.opensMinutes ||
          stop.availability.closesMinutes !== day.closesMinutes ||
          stop.availability.basis !== day.basis ||
          stop.availability.confidence !== day.confidence
        ) {
          issues.push(`${label}: applied window does not match the site/POI intersection.`);
        }
      } else if (stop.availability.status !== "unverified") {
        issues.push(`${label}: unknown operating data is presented as a known window.`);
      }
    }

    const leg = stop.routeFromPrevious;
    if (!leg) {
      issues.push(`${label}: missing route from previous stop.`);
    } else {
      const previousId = index === 0 ? entryPoint?.id : stops[index - 1].poiId;
      const path = leg.poiPath;
      if (path.some(id => id !== entryPoint?.id && !poisById.has(id))) issues.push(`${label}: route contains an unknown transit vertex.`);
      if (leg.fromPOIId !== previousId || path[0] !== previousId) {
        issues.push(`${label}: route does not start at the previous stop.`);
      }
      if (leg.toPOIId !== stop.poiId || path[path.length - 1] !== stop.poiId) {
        issues.push(`${label}: route does not end at this stop.`);
      }
      if (leg.minutes !== stop.travelFromPreviousMinutes) {
        issues.push(`${label}: route minutes differ from travel minutes.`);
      }
      if (leg.connectionIds.length !== path.length - 1) {
        issues.push(`${label}: route path and connections disagree.`);
      }
      let routedMinutes = 0;
      leg.connectionIds.forEach((connectionId, step) => {
        const connection = connectionsById.get(connectionId);
        const a = path[step];
        const b = path[step + 1];
        const links =
          connection &&
          ((connection.fromPOIId === a && connection.toPOIId === b) ||
            (connection.bidirectional && connection.fromPOIId === b && connection.toPOIId === a));
        if (!connection || !links || !isKnown(connection.travelMinutes)) {
          issues.push(`${label}: broken route segment ${a} -> ${b}.`);
          return;
        }
        routedMinutes += connection.travelMinutes.value;
      });
      if (routedMinutes !== leg.minutes) issues.push(`${label}: route segment minutes do not add up.`);
    }

    visitSum += stop.visitMinutes;
    travelSum += stop.travelFromPreviousMinutes;
    waitSum += stop.waitBeforeVisitMinutes;
    clock = stop.departureOffsetMinutes;
  });

  if (visitSum !== totals.visit) issues.push("Visit total does not match stops.");
  if (travelSum !== totals.travel) issues.push("Travel total does not match stops.");
  if (waitSum !== totals.wait) issues.push("Wait total does not match stops.");
  if (stops.length > 0 && clock !== totals.journey) {
    issues.push("Last departure does not match total journey minutes.");
  }

  return issues;
}
