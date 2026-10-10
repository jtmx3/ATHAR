import { formatDuration } from "@/lib/journey-preferences";
import type { StopAvailability } from "@/lib/journey/engine/types";
import type { ResolvedClockTime } from "@/lib/time";

export function formatMinutes(minutes: number): string {
  return minutes === 0 ? "0 minutes" : formatDuration(minutes);
}

export function formatOffset(minutes: number): string {
  return minutes === 0 ? "Start" : `+${formatDuration(minutes)}`;
}

export function formatClock(time: ResolvedClockTime): string {
  return time.dayOffset > 0 ? `${time.time} (+${time.dayOffset} day)` : time.time;
}

export type POINameLookup = Record<string, string>;

/** Discloses access basis; a site constraint is never an independent stop schedule. */
export function formatOperatingAccess(availability: StopAvailability): string {
  if (availability.status !== "within-operating-window") return "Opening hours not verified for this date";
  const range = availability.opens + "–" + availability.closes;
  const confidence = availability.confidence === "verified" ? "verified information" : "planning estimate";
  if (availability.basis === "inherited-site") return "Inherited Petra site access " + range + " (" + confidence + "; no independent stop schedule)";
  if (availability.basis === "site-only") return "Site window " + range + "; independent stop access still needs confirmation";
  return "Recorded opening window " + range + " (" + confidence + ")";
}
