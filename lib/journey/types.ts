import type { ClockTime } from "@/lib/time";
import type { DestinationId } from "@/types/destination";
import type { InterestId, PricingEligibilityQuestionId, VisitorCategory } from "@/types/journey";

/**
 * How much a single piece of data can be trusted.
 * - verified:  supported by an authoritative, current source (requires real provenance).
 * - estimated: approximate or derived value.
 * - demo:      prototype-only placeholder, never to be shown to visitors as fact.
 * - unknown:   missing, outdated or conflicting information.
 */
export type DataConfidence = "verified" | "estimated" | "demo" | "unknown";

export const dataConfidenceLevels: DataConfidence[] = [
  "verified",
  "estimated",
  "demo",
  "unknown",
];

/** Answers "where did this information come from?" for a single value. */
export type Provenance = {
  confidence: DataConfidence;
  sourceName: string;
  sourceUrl?: string;
  /** Date the source was retrieved or verified, YYYY-MM-DD. */
  retrievedOn?: string;
  notes?: string;
};

export type KnownConfidence = Exclude<DataConfidence, "unknown">;

/** Provenance of a value that is present (anything except UNKNOWN). */
export type KnownProvenance = Provenance & { confidence: KnownConfidence };

const confidenceRank: Record<KnownConfidence, number> = { verified: 3, estimated: 2, demo: 1 };

/** The weaker of two confidences: a result is only as trustworthy as its least trusted input. */
export function lowestConfidence(a: KnownConfidence, b: KnownConfidence): KnownConfidence {
  return confidenceRank[a] <= confidenceRank[b] ? a : b;
}

export type KnownValue<T> = {
  value: T;
  provenance: KnownProvenance;
};

export type UnknownValue = {
  value: null;
  provenance: Provenance & { confidence: "unknown" };
};

/**
 * A value paired with its provenance. `value: null` always means UNKNOWN, so
 * consumers can distinguish a known constraint from missing information.
 */
export type SourcedValue<T> = KnownValue<T> | UnknownValue;

export function isKnown<T>(field: SourcedValue<T>): field is KnownValue<T> {
  return field.value !== null;
}

export type POIId = string;

export type POICategory =
  | "passage"
  | "tomb"
  | "temple"
  | "theatre"
  | "street"
  | "monument"
  | "high-place"
  | "museum";

/** WGS 84 decimal degrees. */
export type GeoCoordinates = {
  latitude: number;
  longitude: number;
};

export type VisitDuration = {
  recommendedMinutes: number;
};

export type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export const weekdays: Weekday[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

/**
 * Which calendar dates an operating window applies to.
 * - date:       a single YYYY-MM-DD date (overrides any date-range rule).
 * - date-range: inclusive YYYY-MM-DD range (e.g. a season), optionally limited to weekdays.
 * - all-dates:  a source publishes the hours without dates (e.g. "Daily"); the least
 *               specific rule, overridden by any date-range or single-date rule.
 */
export type OperatingDateRule =
  | { kind: "date"; date: string }
  | { kind: "date-range"; from: string; to: string; weekdays?: Weekday[]; label?: string }
  | { kind: "all-dates"; label?: string };

export type OperatingHours = { opens: ClockTime; closes: ClockTime };

/**
 * One sourced operating rule. Each window carries its own provenance so a single
 * verified date can coexist with unverified seasonal data.
 */
export type OperatingWindow = {
  id: string;
  appliesTo: OperatingDateRule;
  /** `null` means explicitly closed on the matching dates. Overnight windows are not supported. */
  hours: OperatingHours | null;
  provenance: KnownProvenance;
};

export type OperatingSchedule = {
  /** IANA timezone the clock times are expressed in, e.g. "Asia/Amman". */
  timezone: string;
  /** A date with no applicable window is UNKNOWN, never assumed open or closed. */
  windows: OperatingWindow[];
};

/** Amount in Jordanian Dinar. */
export type PriceJOD = number;

/**
 * Explicit evidence about how a POI is ticketed. An unknown model with no applicable
 * POI price rule is not a separate monetary charge, nor evidence of free/included access.
 * Destination admission is a distinct PricedItem. Prices come from pricing rules,
 * resolved through the pricing module.
 */
export type POIPricing =
  | { model: "included-in-destination-ticket" }
  | { model: "separate-ticket" };

/** An officially defined pricing eligibility class, e.g. as published by a ticketing authority. */
export type PricingEligibilityId = string;

export type PricingEligibilityCategory = {
  id: PricingEligibilityId;
  destinationId: DestinationId;
  /** Label as published by the source; ATHAR does not invent class names. */
  label: string;
  description?: string;
  provenance: KnownProvenance;
};

export type PricedItem =
  | { kind: "destination-entry" }
  | { kind: "poi-ticket"; poiId: POIId };

export type PricingRule = {
  id: string;
  destinationId: DestinationId;
  item: PricedItem;
  eligibilityId: PricingEligibilityId;
  /** Ticket type as named by the source, e.g. a one-day or multi-day ticket. */
  ticketType: string;
  ticketDurationDays?: number;
  amountJOD: PriceJOD;
  /** Inclusive YYYY-MM-DD validity; omitted bounds are open-ended. */
  validFrom?: string;
  validTo?: string;
  provenance: KnownProvenance;
};

/**
 * Links a visitor-facing planner category to official eligibility classes.
 * `unmapped` means ATHAR cannot yet determine which official class applies.
 * More than one ID means the planner inputs are not specific enough.
 */
export type VisitorEligibilityMapping =
  | { status: "unmapped"; notes: string }
  | { status: "mapped"; eligibilityIds: PricingEligibilityId[]; provenance: KnownProvenance }
  | {
      status: "matchers";
      /** Questions asked, in display order. Order is presentation only; it never implies precedence. */
      questions: PricingEligibilityQuestionId[];
      matchers: EligibilityMatcher[];
      /** Sourced precedence between simultaneously applicable classes. Only VERIFIED rules are applied. */
      precedence: EligibilityPrecedenceRule[];
      provenance: KnownProvenance;
    };

export type EligibilityCondition = {
  questionId: PricingEligibilityQuestionId;
  answer: "yes" | "no";
};

/**
 * One official eligibility class and the answers that, per the source, make it
 * applicable. A visitor can match several matchers at once.
 */
export type EligibilityMatcher = {
  eligibilityId: PricingEligibilityId;
  conditions: EligibilityCondition[];
  provenance: KnownProvenance;
};

/** When `preferredId` and any of `overIds` both match, the source says `preferredId` applies. */
export type EligibilityPrecedenceRule = {
  preferredId: PricingEligibilityId;
  overIds: PricingEligibilityId[];
  provenance: KnownProvenance;
};

export type DestinationPricing = {
  destinationId: DestinationId;
  eligibilityCategories: PricingEligibilityCategory[];
  /** A visitor category missing here is treated as unmapped. */
  visitorCategoryMappings: Partial<Record<VisitorCategory, VisitorEligibilityMapping>>;
  rules: PricingRule[];
};

export type Interpretation = {
  title: string;
  text: string;
  language: string;
};

export type HeritagePOI = {
  id: POIId;
  destinationId: DestinationId;
  name: string;
  alternateNames?: string[];
  category: POICategory;
  coordinates: SourcedValue<GeoCoordinates>;
  /** ATHAR editorial classification used for relevance ranking, not a factual claim. */
  interestTags: InterestId[];
  visitDuration: SourcedValue<VisitDuration>;
  availability: SourcedValue<OperatingSchedule>;
  /** Explicit site-bound outdoor access; never independent POI hours or guaranteed interior access. */
  accessBasis?: SourcedValue<"INHERITED_SITE_WINDOW">;
  /** Identity/location evidence separate from schedule provenance. */
  monumentProvenance?: KnownProvenance;
  pricing: SourcedValue<POIPricing>;
  interpretation: SourcedValue<Interpretation>;
};

/**
 * Destination-level operating data, e.g. site and visitor-centre access hours.
 * Distinct from per-POI hours: the engine enforces the intersection of both.
 */
export type DestinationOperations = {
  destinationId: DestinationId;
  siteAccess: SourcedValue<OperatingSchedule>;
};

/** A supported physical entry, never a selected visit. Unknown coordinates stay unresolved. */
export type EntryPoint = {
  id: string;
  destinationId: DestinationId;
  label: string;
  mode: "visitor-center-main-trail";
  coordinates: SourcedValue<GeoCoordinates>;
  provenance: KnownProvenance;
};
export type TravelTimeDerivation = {
  distanceMetres: SourcedValue<number>;
  walkingSpeedMetresPerSecond: number;
  unroundedMinutes: number;
  rounding: "ceil";
  methodologicalSourceUrl: string;
  limitation: string;
};
export type TravelMode = "walk";

/** One point along an official trail, as published. `poiId` is null when no ATHAR POI clearly matches. */
export type TrailWaypoint = { label: string; poiId: POIId | null };

export type TrailDuration = { minMinutes: number; maxMinutes: number };

/**
 * An officially published trail. `provenance` covers membership and order only.
 * Trail-level distance and duration are separate claims and never imply
 * per-POI visit durations or per-edge walking times.
 */
export type Trail = {
  id: string;
  destinationId: DestinationId;
  name: string;
  waypoints: TrailWaypoint[];
  oneWayDistanceKm: SourcedValue<number>;
  duration: SourcedValue<TrailDuration>;
  /** Verbatim publication, including ambiguous time notation, never used in scheduling. */
  publishedDuration?: SourcedValue<string>;
  start?: SourcedValue<string>;
  end?: SourcedValue<string>;
  /** Conflicting published distance claims kept separately from a resolved distance. */
  publishedDistanceClaims?: { label: string; km: number; provenance: KnownProvenance }[];
  difficulty: SourcedValue<string>;
  provenance: KnownProvenance;
};

/**
 * Why a connection exists.
 * - official-trail:  consecutive waypoints on a published trail.
 * - prototype-link:  an ATHAR assumption made for engine development.
 */
export type ConnectionRelationship =
  | { kind: "official-trail"; trailId: string; fromWaypoint: number; toWaypoint: number }
  | { kind: "prototype-link" };

/**
 * A traversable relationship between POI or EntryPoint vertices. Not derived from straight-line distance.
 * The relationship and the travel time are separate claims with separate provenance.
 */
export type POIConnection = {
  id: string;
  destinationId: DestinationId;
  fromPOIId: POIId;
  toPOIId: POIId;
  /** True when the same travel time applies in both directions. */
  bidirectional: boolean;
  mode: TravelMode;
  relationship: SourcedValue<ConnectionRelationship>;
  travelMinutes: SourcedValue<number>;
  derivation?: TravelTimeDerivation;
};

/** An access/transit segment reuses the same directed connection graph. */
export type TransitSegment = POIConnection;

/**
 * The walked path of one connection, as a polyline from `fromPOIId` to `toPOIId`
 * of that connection. A separate claim from the POI locations, the relationship
 * and the travel time. A connection with no RouteGeometry record has UNKNOWN
 * geometry: renderers may draw a visual link between stops, never a verified path.
 */
export type RouteGeometry = {
  id: string;
  destinationId: DestinationId;
  connectionId: string;
  /** At least two points, WGS 84, ordered in the connection's from→to direction. */
  path: GeoCoordinates[];
  provenance: KnownProvenance;
};

/** Weakest claim wins; missing evidence is UNKNOWN, never implicitly verified. */
export function weakestConfidence(levels: DataConfidence[]): DataConfidence {
  if (!levels.length || levels.includes("unknown")) return "unknown";
  return (levels as KnownConfidence[]).reduce(lowestConfidence);
}
