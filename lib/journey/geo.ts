import type { GeoCoordinates } from "./types";

/** Axis-aligned WGS 84 bounds. Does not handle antimeridian crossing (not needed for Jordan). */
export type GeoBounds = {
  south: number;
  west: number;
  north: number;
  east: number;
};

/** Problems with a candidate coordinate; empty when it is a valid WGS 84 point. */
export function geoCoordinateIssues(value: unknown): string[] {
  if (typeof value !== "object" || value === null) return ["coordinate is not an object"];
  const { latitude, longitude } = value as Record<string, unknown>;
  const issues: string[] = [];
  if (typeof latitude !== "number" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    issues.push(`invalid latitude ${String(latitude)}`);
  }
  if (
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    issues.push(`invalid longitude ${String(longitude)}`);
  }
  return issues;
}

export function isValidGeoCoordinates(value: unknown): value is GeoCoordinates {
  return geoCoordinateIssues(value).length === 0;
}

/**
 * Bounds of the valid points, or null when fewer than `minimumPoints` are usable.
 * Invalid points are ignored, never corrected.
 */
export function computeGeoBounds(points: GeoCoordinates[], minimumPoints = 2): GeoBounds | null {
  const usable = points.filter(isValidGeoCoordinates);
  if (usable.length === 0 || usable.length < minimumPoints) return null;
  const latitudes = usable.map((point) => point.latitude);
  const longitudes = usable.map((point) => point.longitude);
  return {
    south: Math.min(...latitudes),
    west: Math.min(...longitudes),
    north: Math.max(...latitudes),
    east: Math.max(...longitudes),
  };
}
