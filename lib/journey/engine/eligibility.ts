import { resolveEffectiveOperatingDay, type ResolvedOperatingDay } from "../operating-hours";
import { isKnown, type HeritagePOI, type OperatingSchedule, type SourcedValue } from "../types";
import type { Exclusion, StopAvailability } from "./types";

export type EligiblePOI = {
  poi: HeritagePOI;
  /** Position in the dataset, used for stable tie-breaking. */
  datasetIndex: number;
  visitMinutes: number;
};

export type PlannablePOI = EligiblePOI & { availability: StopAvailability };

/**
 * Stage: data eligibility.
 * A POI can only be scheduled when its visit duration is known. UNKNOWN durations
 * are never replaced with a default number.
 */
export function checkDataEligibility(pois: HeritagePOI[]): {
  eligible: EligiblePOI[];
  exclusions: Exclusion[];
} {
  const eligible: EligiblePOI[] = [];
  const exclusions: Exclusion[] = [];

  pois.forEach((poi, datasetIndex) => {
    if (!isKnown(poi.visitDuration)) {
      exclusions.push({
        poiId: poi.id,
        reason: "missing-visit-duration",
        detail: "Visit duration is UNKNOWN, so the stop cannot be scheduled.",
      });
      return;
    }
    const minutes = poi.visitDuration.value.recommendedMinutes;
    if (!Number.isInteger(minutes) || minutes <= 0) {
      exclusions.push({
        poiId: poi.id,
        reason: "missing-visit-duration",
        detail: `Visit duration ${minutes} is not a positive whole number of minutes.`,
      });
      return;
    }
    eligible.push({ poi, datasetIndex, visitMinutes: minutes });
  });

  return { eligible, exclusions };
}

const layerConfidence = (day: ResolvedOperatingDay) => (day.status === "open" ? day.confidence : null);

/**
 * Availability of a POI on a date, as the engine will enforce it: the intersection
 * of destination site hours and the POI's own hours, whichever are known.
 */
export function resolveStopAvailability(
  poi: HeritagePOI,
  visitDate: string,
  siteAccess?: SourcedValue<OperatingSchedule>,
): StopAvailability | { status: "closed"; confidence: string; closedBy: string } {
  const day = resolveEffectiveOperatingDay({ siteAccess, poiAvailability: poi.availability, accessBasis: poi.accessBasis, isoDate: visitDate });
  if (day.status === "unknown") return { status: "unverified", reason: day.reason };
  if (day.status === "closed") return { status: "closed", confidence: day.confidence, closedBy: day.closedBy };
  return {
    status: "within-operating-window",
    confidence: day.confidence,
    basis: day.basis,
    siteConfidence: layerConfidence(day.site),
    poiConfidence: layerConfidence(day.poi),
    opens: day.opens,
    closes: day.closes,
    opensMinutes: day.opensMinutes,
    closesMinutes: day.closesMinutes,
  };
}

/**
 * Stage: hard constraints known per POI on the visit date.
 * A known closure excludes the POI; a known window is carried forward and
 * enforced minute-by-minute during scheduling. UNKNOWN operating data is allowed
 * for prototype execution but marked unverified, never presented as confirmed open.
 */
export function applyHardConstraints(
  eligible: EligiblePOI[],
  visitDate: string,
  siteAccess?: SourcedValue<OperatingSchedule>,
): { passed: PlannablePOI[]; exclusions: Exclusion[] } {
  const passed: PlannablePOI[] = [];
  const exclusions: Exclusion[] = [];

  for (const candidate of eligible) {
    const availability = resolveStopAvailability(candidate.poi, visitDate, siteAccess);
    if (availability.status === "closed") {
      const source =
        availability.closedBy === "site"
          ? "Site operating data"
          : availability.closedBy === "no-overlap"
            ? "Site and POI hours do not overlap; operating data"
            : "Operating data";
      exclusions.push({
        poiId: candidate.poi.id,
        reason: "closed-on-visit-date",
        detail: `${source} (${availability.confidence.toUpperCase()}) shows it closed on ${visitDate}.`,
      });
      continue;
    }
    passed.push({ ...candidate, availability });
  }

  return { passed, exclusions };
}
