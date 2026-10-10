/**
 * Availability of a destination within ATHAR.
 * - "pilot": journeys are being built for this destination (MVP).
 * - "coming-soon": listed for visibility only; no journey functionality.
 */
export type DestinationStatus = "pilot" | "coming-soon";

/** Stable destination identifier. The destination slug doubles as its ID. */
export type DestinationId = string;

export type Destination = {
  slug: DestinationId;
  name: string;
  status: DestinationStatus;
  summary: string;
};
