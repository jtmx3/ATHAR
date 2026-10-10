import type { RoutePlanner } from "./routing";
import { simulateSequence } from "./scheduling";
import type { RankedCandidate } from "./scoring";
import type { Exclusion } from "./types";

export const SELECTION_RULE =
  "Greedy cheapest insertion. Candidates are processed by relevance score (desc), then dataset order (asc). Each is tried at every position in the current route and simulated on the clock from the supported entry at the start time; the position with the shortest total journey (travel + waits + visits) wins (ties: earliest position). A position is only valid if every leg is routable and every stop with a known operating window starts at or after opening and finishes by closing. The insertion is accepted only if the journey fits the available time and VERIFIED costs stay within budget.";

/**
 * Stages: feasible stop selection + route sequencing.
 * Sequencing happens during insertion, so feasibility is always judged on the
 * real routed and timed order. Relevance never overrides a hard constraint.
 */
export function selectStops({
  ranked,
  availableMinutes,
  startMinutes,
  planner,
  exceedsVerifiedBudget,
}: {
  ranked: RankedCandidate[];
  availableMinutes: number;
  startMinutes: number;
  planner: RoutePlanner;
  exceedsVerifiedBudget: (sequence: RankedCandidate[]) => boolean;
}): { sequence: RankedCandidate[]; exclusions: Exclusion[] } {
  let sequence: RankedCandidate[] = [];
  const exclusions: Exclusion[] = [];

  for (const candidate of ranked) {
    let best: { trial: RankedCandidate[]; totalMinutes: number } | null = null;
    let sawRoutableTrial = false;

    for (let position = 0; position <= sequence.length; position++) {
      const trial = [...sequence.slice(0, position), candidate, ...sequence.slice(position)];
      const simulation = simulateSequence(trial, planner, startMinutes);
      if (!simulation.ok) {
        if (simulation.reason === "outside-operating-hours") sawRoutableTrial = true;
        continue;
      }
      sawRoutableTrial = true;
      if (!best || simulation.totalMinutes < best.totalMinutes) {
        best = { trial, totalMinutes: simulation.totalMinutes };
      }
    }

    if (!best) {
      exclusions.push(
        sawRoutableTrial
          ? {
              poiId: candidate.poi.id,
              reason: "outside-operating-hours",
              detail: "No position lets the visit start after opening and finish before closing.",
            }
          : {
              poiId: candidate.poi.id,
              reason: "no-usable-route",
              detail: "No usable path links the supported entry and selected stops to this POI; missing travel durations are never zero.",
            },
      );
      continue;
    }
    if (best.totalMinutes > availableMinutes) {
      exclusions.push({
        poiId: candidate.poi.id,
        reason: "insufficient-remaining-time",
        detail: `Adding it would need ${best.totalMinutes} of ${availableMinutes} available minutes.`,
      });
      continue;
    }
    if (exceedsVerifiedBudget(best.trial)) {
      exclusions.push({
        poiId: candidate.poi.id,
        reason: "exceeds-verified-budget",
        detail: "VERIFIED ticket costs would exceed the visitor's budget.",
      });
      continue;
    }
    sequence = best.trial;
  }

  return { sequence, exclusions };
}
