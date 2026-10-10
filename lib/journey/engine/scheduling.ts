import { minutesToClockTime } from "@/lib/time";
import type { RoutePlanner } from "./routing";
import { buildSelectionReason, type RankedCandidate } from "./scoring";
import type { JourneyStop, RouteLeg } from "./types";

export type StopTiming = {
  arrivalOffsetMinutes: number;
  visitStartOffsetMinutes: number;
  departureOffsetMinutes: number;
  waitBeforeVisitMinutes: number;
  travelFromPreviousMinutes: number;
  leg: RouteLeg | null;
};

export type SimulatedSequence =
  | {
      ok: true;
      timings: StopTiming[];
      visitMinutes: number;
      travelMinutes: number;
      waitMinutes: number;
      /** Last departure offset: the full journey duration including waits. */
      totalMinutes: number;
    }
  | { ok: false; reason: "no-usable-route" | "outside-operating-hours"; poiId: string };

/**
 * Simulates an ordered sequence on the clock, starting at `startMinutes` after
 * midnight. A stop with a known operating window cannot start before opening
 * (the visitor waits) and cannot finish after closing (the sequence is rejected).
 * Stops with unverified availability are not time-constrained.
 */
export function simulateSequence(
  sequence: RankedCandidate[],
  planner: RoutePlanner,
  startMinutes: number,
): SimulatedSequence {
  const timings: StopTiming[] = [];
  let clock = planner.entryWaitMinutes;
  let visitMinutes = 0;
  let travelMinutes = 0;
  let waitMinutes = planner.entryWaitMinutes;

  for (let index = 0; index < sequence.length; index++) {
    const candidate = sequence[index];
    const origin = index === 0 ? planner.entryPoint?.id : sequence[index - 1].poi.id;
    const leg = origin ? planner.route(origin, candidate.poi.id) : null;
    if (!leg) return { ok: false, reason: "no-usable-route", poiId: candidate.poi.id };

    const travel = leg?.minutes ?? 0;
    const arrival = clock + travel;
    let visitStart = arrival;

    const { availability } = candidate;
    if (availability.status === "within-operating-window") {
      const opensOffset = availability.opensMinutes - startMinutes;
      const closesOffset = availability.closesMinutes - startMinutes;
      visitStart = Math.max(arrival, opensOffset);
      if (visitStart + candidate.visitMinutes > closesOffset) {
        return { ok: false, reason: "outside-operating-hours", poiId: candidate.poi.id };
      }
    }

    const departure = visitStart + candidate.visitMinutes;
    timings.push({
      arrivalOffsetMinutes: arrival,
      visitStartOffsetMinutes: visitStart,
      departureOffsetMinutes: departure,
      waitBeforeVisitMinutes: visitStart - arrival,
      travelFromPreviousMinutes: travel,
      leg,
    });
    visitMinutes += candidate.visitMinutes;
    travelMinutes += travel;
    waitMinutes += visitStart - arrival;
    clock = departure;
  }

  return { ok: true, timings, visitMinutes, travelMinutes, waitMinutes, totalMinutes: clock };
}

/**
 * Stage: scheduling. Relative offsets are kept for arithmetic; wall-clock times
 * are resolved against the requested start time.
 * Returns null if the sequence is not schedulable (the engine treats that as failure).
 */
export function scheduleStops(
  sequence: RankedCandidate[],
  planner: RoutePlanner,
  startMinutes: number,
  selectedInterestCount: number,
): JourneyStop[] | null {
  const simulation = simulateSequence(sequence, planner, startMinutes);
  if (!simulation.ok) return null;

  return sequence.map((candidate, index) => {
    const timing = simulation.timings[index];
    return {
      poiId: candidate.poi.id,
      order: index + 1,
      arrivalOffsetMinutes: timing.arrivalOffsetMinutes,
      visitStartOffsetMinutes: timing.visitStartOffsetMinutes,
      departureOffsetMinutes: timing.departureOffsetMinutes,
      arrivalTime: minutesToClockTime(startMinutes + timing.arrivalOffsetMinutes),
      visitStartTime: minutesToClockTime(startMinutes + timing.visitStartOffsetMinutes),
      departureTime: minutesToClockTime(startMinutes + timing.departureOffsetMinutes),
      waitBeforeVisitMinutes: timing.waitBeforeVisitMinutes,
      visitMinutes: candidate.visitMinutes,
      travelFromPreviousMinutes: timing.travelFromPreviousMinutes,
      routeFromPrevious: timing.leg,
      matchedInterests: candidate.matchedInterests,
      relevanceScore: candidate.score,
      selectionReason: buildSelectionReason(candidate.matchedInterests, selectedInterestCount),
      availability: candidate.availability,
    };
  });
}
