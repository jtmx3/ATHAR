import { clockTimeToMinutes, minutesToClockTime, type ClockTime } from "@/lib/time";
import {
  isKnown,
  lowestConfidence,
  weekdays,
  type KnownConfidence,
  type OperatingDateRule,
  type OperatingSchedule,
  type OperatingWindow,
  type SourcedValue,
  type Weekday,
} from "./types";

type UnknownReason =
  | "availability-unknown"
  | "no-window-for-date"
  | "conflicting-windows"
  | "malformed-window";

/** Operating status of one schedule on one calendar date. */
export type ResolvedOperatingDay =
  | { status: "unknown"; reason: UnknownReason }
  | { status: "closed"; windowId: string; confidence: KnownConfidence }
  | {
      status: "open";
      windowId: string;
      confidence: KnownConfidence;
      opens: ClockTime;
      closes: ClockTime;
      opensMinutes: number;
      closesMinutes: number;
    };

/** Weekday of a YYYY-MM-DD calendar date, independent of the server timezone. */
export function weekdayOf(isoDate: string): Weekday {
  return weekdays[new Date(`${isoDate}T00:00:00Z`).getUTCDay()];
}

export function windowAppliesOn(rule: OperatingDateRule, isoDate: string): boolean {
  if (rule.kind === "all-dates") return true;
  if (rule.kind === "date") return rule.date === isoDate;
  if (isoDate < rule.from || isoDate > rule.to) return false;
  return !rule.weekdays || rule.weekdays.includes(weekdayOf(isoDate));
}

const SPECIFICITY: Record<OperatingDateRule["kind"], number> = {
  "all-dates": 0,
  "date-range": 1,
  date: 2,
};

/**
 * Resolves the operating window that applies on a date.
 * More specific rules override less specific ones (date > date-range > all-dates).
 * Two equally specific rules for the same date are a conflict, and conflicts or
 * gaps are UNKNOWN, never guessed.
 */
export function resolveOperatingDay(
  availability: SourcedValue<OperatingSchedule>,
  isoDate: string,
): ResolvedOperatingDay {
  if (!isKnown(availability)) return { status: "unknown", reason: "availability-unknown" };

  const applicable = availability.value.windows.filter((w) => windowAppliesOn(w.appliesTo, isoDate));
  if (applicable.length === 0) return { status: "unknown", reason: "no-window-for-date" };

  const specificity = (window: OperatingWindow) => SPECIFICITY[window.appliesTo.kind];
  const top = Math.max(...applicable.map(specificity));
  const winners = applicable.filter((w) => specificity(w) === top);
  if (winners.length > 1) return { status: "unknown", reason: "conflicting-windows" };

  const [window] = winners;
  const confidence = lowestConfidence(
    availability.provenance.confidence,
    window.provenance.confidence,
  );
  if (window.hours === null) return { status: "closed", windowId: window.id, confidence };

  const opensMinutes = clockTimeToMinutes(window.hours.opens);
  const closesMinutes = clockTimeToMinutes(window.hours.closes);
  if (opensMinutes === null || closesMinutes === null || closesMinutes <= opensMinutes) {
    return { status: "unknown", reason: "malformed-window" };
  }
  return {
    status: "open",
    windowId: window.id,
    confidence,
    opens: window.hours.opens,
    closes: window.hours.closes,
    opensMinutes,
    closesMinutes,
  };
}

/** Which schedules contributed to an effective window. */
export type WindowBasis = "site-and-poi" | "site-only" | "poi-only" | "inherited-site";

/**
 * The constraint the engine enforces for a POI on a date: the intersection of
 * every applicable known window (destination site access and the POI's own hours).
 * Each layer is kept so its confidence can be disclosed separately.
 */
export type EffectiveOperatingDay =
  | { status: "unknown"; reason: UnknownReason; site: ResolvedOperatingDay; poi: ResolvedOperatingDay }
  | {
      status: "closed";
      closedBy: "site" | "poi" | "no-overlap";
      confidence: KnownConfidence;
      site: ResolvedOperatingDay;
      poi: ResolvedOperatingDay;
    }
  | {
      status: "open";
      basis: WindowBasis;
      confidence: KnownConfidence;
      opens: ClockTime;
      closes: ClockTime;
      opensMinutes: number;
      closesMinutes: number;
      site: ResolvedOperatingDay;
      poi: ResolvedOperatingDay;
    };

const UNKNOWN_SITE: SourcedValue<OperatingSchedule> = {
  value: null,
  provenance: { confidence: "unknown", sourceName: "Not yet sourced" },
};

export function resolveEffectiveOperatingDay({
  siteAccess = UNKNOWN_SITE,
  poiAvailability,
  accessBasis,
  isoDate,
}: {
  siteAccess?: SourcedValue<OperatingSchedule>;
  poiAvailability: SourcedValue<OperatingSchedule>;
  accessBasis?: SourcedValue<"INHERITED_SITE_WINDOW">;
  isoDate: string;
}): EffectiveOperatingDay {
  const site = resolveOperatingDay(siteAccess, isoDate);
  const poi = resolveOperatingDay(poiAvailability, isoDate);

  if (site.status === "closed") return { status: "closed", closedBy: "site", confidence: site.confidence, site, poi };
  if (poi.status === "closed") return { status: "closed", closedBy: "poi", confidence: poi.confidence, site, poi };

  const open = [site, poi].filter((day) => day.status === "open");
  if (open.length === 0) {
    return { status: "unknown", reason: poi.status === "unknown" ? poi.reason : "availability-unknown", site, poi };
  }

  const opensMinutes = Math.max(...open.map((day) => day.opensMinutes));
  const closesMinutes = Math.min(...open.map((day) => day.closesMinutes));
  const confidence = open.map((day) => day.confidence).reduce(lowestConfidence);
  if (closesMinutes <= opensMinutes) {
    return { status: "closed", closedBy: "no-overlap", confidence, site, poi };
  }

  const basis: WindowBasis =
    open.length === 2 ? "site-and-poi" : site.status === "open"
      ? accessBasis?.value === "INHERITED_SITE_WINDOW" && accessBasis.provenance.confidence === "verified" && Boolean(accessBasis.provenance.sourceUrl && accessBasis.provenance.retrievedOn) && poiAvailability.value === null
        ? "inherited-site" : "site-only"
      : "poi-only";
  return {
    status: "open",
    basis,
    confidence,
    opens: minutesToClockTime(opensMinutes).time,
    closes: minutesToClockTime(closesMinutes).time,
    opensMinutes,
    closesMinutes,
    site,
    poi,
  };
}
