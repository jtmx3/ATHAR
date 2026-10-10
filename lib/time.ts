/**
 * Deterministic 24-hour clock utilities. No Date parsing, no locale, no timezone:
 * engine calculations must produce identical results on every machine.
 */

/** Local wall-clock time in strict 24-hour "HH:mm" format, e.g. "09:00", "14:30". */
export type ClockTime = string;

/** A clock time reached after adding minutes, with how many midnights were crossed. */
export type ResolvedClockTime = { time: ClockTime; dayOffset: number };

export const MINUTES_PER_DAY = 24 * 60;

const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isClockTime(value: unknown): value is ClockTime {
  return typeof value === "string" && CLOCK_TIME_PATTERN.test(value);
}

/** Minutes since midnight, or null when the value is not a strict HH:mm time. */
export function clockTimeToMinutes(value: string): number | null {
  const match = CLOCK_TIME_PATTERN.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Converts minutes since midnight of day 0 into a clock time, handling overflow past midnight. */
export function minutesToClockTime(totalMinutes: number): ResolvedClockTime {
  if (!Number.isInteger(totalMinutes)) {
    throw new RangeError(`Expected whole minutes, received ${totalMinutes}.`);
  }
  const dayOffset = Math.floor(totalMinutes / MINUTES_PER_DAY);
  const minuteOfDay = totalMinutes - dayOffset * MINUTES_PER_DAY;
  return {
    time: `${pad(Math.floor(minuteOfDay / 60))}:${pad(minuteOfDay % 60)}`,
    dayOffset,
  };
}

export function addMinutesToClockTime(start: ClockTime, minutes: number): ResolvedClockTime {
  const startMinutes = clockTimeToMinutes(start);
  if (startMinutes === null) throw new RangeError(`Invalid clock time "${start}".`);
  return minutesToClockTime(startMinutes + minutes);
}
