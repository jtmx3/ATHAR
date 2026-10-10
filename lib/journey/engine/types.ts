import type { ClockTime, ResolvedClockTime } from "@/lib/time";
import type { DestinationId } from "@/types/destination";
import type { InterestId, JourneyPreferences, VisitorCategory } from "@/types/journey";
import type { ResolvedOperatingDay, WindowBasis } from "../operating-hours";
import type { EligibilityResolution, PriceResolution } from "../pricing";
import type {
  EntryPoint,
  TransitSegment,
  DataConfidence,
  DestinationPricing,
  HeritagePOI,
  KnownConfidence,
  OperatingSchedule,
  POIConnection,
  POIId,
  SourcedValue,
} from "../types";

export type { KnownConfidence };

export const JOURNEY_ENGINE_VERSION = "journey-engine/v2";

export type JourneyStatus =
  | "success"
  | "no-feasible-journey"
  | "insufficient-data"
  | "invalid-preferences";

/** Everything the engine reads. Injected so the engine stays pure and testable. */
export type JourneyDataset = {
  entryPoint?: EntryPoint;
  entryConnections?: TransitSegment[];
  pois: HeritagePOI[];
  connections: POIConnection[];
  pricing: DestinationPricing;
  /** Destination-level site access hours. Absent means UNKNOWN. */
  siteAccess?: SourcedValue<OperatingSchedule>;
};

/** A movement from an entry vertex or between two consecutive stops, resolved from the connection dataset. */
export type RouteLeg = {
  fromPOIId: POIId;
  toPOIId: POIId;
  minutes: number;
  /** Every routing vertex walked through, including the entry when applicable and both endpoints. */
  poiPath: POIId[];
  connectionIds: string[];
};

type UnknownOperatingReason = Extract<ResolvedOperatingDay, { status: "unknown" }>["reason"];

/**
 * Operating status of a stop on the visit date.
 * - unverified: no usable operating window exists, so the stop is NOT confirmed open.
 * - within-operating-window: a known window was enforced; it is only a
 *   confirmed opening when `confidence` is "verified".
 */
export type StopAvailability =
  | { status: "unverified"; reason: UnknownOperatingReason }
  | {
      status: "within-operating-window";
      /** Lowest confidence among the windows that were intersected. */
      confidence: KnownConfidence;
      basis: WindowBasis;
      /** Confidence of the destination site window, or null when none applied. */
      siteConfidence: KnownConfidence | null;
      /** Confidence of the POI's own window, or null when none applied. */
      poiConfidence: KnownConfidence | null;
      opens: ClockTime;
      closes: ClockTime;
      opensMinutes: number;
      closesMinutes: number;
    };

export type JourneyStop = {
  poiId: POIId;
  /** 1-based position in the journey. */
  order: number;
  /** Minutes from journey start when the visitor arrives at this stop. */
  arrivalOffsetMinutes: number;
  /** Minutes from journey start when the visit begins (after any wait for opening). */
  visitStartOffsetMinutes: number;
  departureOffsetMinutes: number;
  /** Wall-clock times resolved against the requested start time. */
  arrivalTime: ResolvedClockTime;
  visitStartTime: ResolvedClockTime;
  departureTime: ResolvedClockTime;
  /** Minutes spent waiting because the visitor would arrive before opening. */
  waitBeforeVisitMinutes: number;
  visitMinutes: number;
  travelFromPreviousMinutes: number;
  /** First stop receives the entry-access leg; null is invalid in successful results. */
  routeFromPrevious: RouteLeg | null;
  matchedInterests: InterestId[];
  relevanceScore: number;
  selectionReason: string;
  availability: StopAvailability;
};

/**
 * - verified: each stop has verified site and independent POI hours, or explicit
 *   sourced inherited-site access. Inheritance never asserts independent hours.
 * - not-fully-verified: at least one stop lacks that evidence.
 */
export type OperationalFeasibility = {
  status: "verified" | "not-fully-verified";
  verifiedStopCount: number;
  unverifiedStopIds: POIId[];
  /** Stops constrained only by verified site hours; their own hours are not published. */
  siteOnlyStopIds: POIId[];
};

export type CostLine = {
  item: "destination-entry" | "poi-ticket";
  poiId: POIId | null;
} & (
  | Extract<PriceResolution, { status: "known" }>
  | { status: "known"; amountJOD: 0; confidence: KnownConfidence; ruleId: null; reason: "included-in-destination-ticket" }
  | { status: "unknown"; reason: "pricing-model-unknown" | "no-pricing-data" | "no-rule-for-eligibility" }
  | Extract<PriceResolution, { status: "insufficient-information" }>
);

/**
 * - verified-within-budget: every line is known and VERIFIED and the total fits the budget.
 * - verified-over-budget:   VERIFIED costs alone already exceed the budget (hard violation).
 * - insufficient-information: prices exist, but ATHAR cannot tell which one applies.
 * - unverified:             some prices are unknown or not verified; affordability is not claimed.
 */
export type CostFeasibilityStatus =
  | "verified-within-budget"
  | "verified-over-budget"
  | "insufficient-information"
  | "unverified";

export type CostFeasibility = {
  status: CostFeasibilityStatus;
  currency: "JOD";
  budgetJOD: number;
  visitorCategory: VisitorCategory;
  eligibility: EligibilityResolution;
  /** Sum of known lines only. Never presented as the journey cost when lines are unresolved. */
  knownSubtotalJOD: number;
  /** Sum of VERIFIED known lines only; the amount used for the budget hard constraint. */
  verifiedSubtotalJOD: number;
  /** Total of assessed admission/explicit stop-ticket records only; null unless every line is known. */
  totalJOD: number | null;
  /** Weakest confidence among known lines, null when no line is known. */
  confidence: KnownConfidence | null;
  unknownLineCount: number;
  insufficientLineCount: number;
  lines: CostLine[];
};

export type ExclusionReason =
  | "missing-visit-duration"
  | "closed-on-visit-date"
  | "no-matching-interest"
  | "insufficient-remaining-time"
  | "outside-operating-hours"
  | "no-usable-route"
  | "exceeds-verified-budget";

export type Exclusion = { poiId: POIId; reason: ExclusionReason; detail: string };

export type JourneyDiagnostics = {
  candidateCount: number;
  eligibleCount: number;
  constraintPassedCount: number;
  relevantCount: number;
  selectedCount: number;
  exclusions: Exclusion[];
  /** Connections ignored because their travel time is UNKNOWN or they reference missing POIs. */
  unusableConnectionIds: string[];
  scoringRule: string;
  selectionRule: string;
};

export type DataQualityField =
  | "siteHours"
  | "operatingHours"
  | "inheritedSiteAccess"
  | "visitDuration"
  | "coordinates"
  | "interpretation"
  | "pricing"
  | "routeRelationship"
  | "routeTravelTime";

export type ConfidenceCounts = Record<DataConfidence, number>;

export type DataQualitySummary = {
  counts: ConfidenceCounts;
  byField: Record<DataQualityField, ConfidenceCounts>;
  usesDemoData: boolean;
  hasUnknownData: boolean;
  fullyVerified: boolean;
};

export type JourneyFailureCode =
  | "invalid-preferences"
  | "no-candidate-pois"
  | "no-plannable-pois"
  | "all-closed-on-visit-date"
  | "no-matching-pois"
  | "insufficient-time"
  | "outside-operating-hours"
  | "exceeds-budget"
  | "hard-gate-failed"
  | "selection-failed";

/** Compatibility fields for the existing failure UI; new consumers use semantic reasons. */
export type LegacyJourneyFailure = {
  code: JourneyFailureCode;
  message: string;
  /** Shortest time that would allow at least one stop, when known. */
  minimumRequiredMinutes?: number;
  missingData?: string[];
  issues?: string[];
};

/** Single source of truth consumed by the timeline and, later, map, 3D and stories. */
export type AccessRoute = { route: RouteLeg; transitPath: { id: string; label: string | null }[]; segments: TransitSegment[]; travelMinutes: number; travelTimeConfidence: DataConfidence; relationshipConfidence: DataConfidence };

export type JourneyResultFields = {
  engineVersion: typeof JOURNEY_ENGINE_VERSION;
  destination: DestinationId;
  requestedPreferences: JourneyPreferences;
  stops: JourneyStop[];
  entryPoint: EntryPoint | null;
  entryWaitMinutes: number;
  entryAccess: AccessRoute | null;
  startTime: ClockTime;
  /** Departure from the last stop; null when there are no stops. */
  endTime: ResolvedClockTime | null;
  availableMinutes: number;
  totalVisitMinutes: number;
  totalTravelMinutes: number;
  totalWaitMinutes: number;
  totalJourneyMinutes: number;
  operational: OperationalFeasibility;
  cost: CostFeasibility;
  diagnostics: JourneyDiagnostics;
  dataQuality: DataQualitySummary;
};


export type FailureStage = "validation" | "candidates" | "data-eligibility" | "operational-filtering" | "ranking" | "selection" | "scheduling" | "hard-gate";
export type JourneyFailureAction = "REVIEW_PREFERENCES" | "START_EARLIER" | "INCREASE_AVAILABLE_TIME" | "INCREASE_BUDGET";
type AffectedCandidates = { candidateIds: POIId[]; affectedCandidateCount: number };
export type JourneyFailureReason =
  | { code: "INVALID_PREFERENCES"; evidence: { fields: string[] } }
  | { code: "NO_ELIGIBLE_LOCATIONS"; evidence: AffectedCandidates & { candidateCount: number } }
  | { code: "NO_MATCHING_INTERESTS"; evidence: AffectedCandidates & { selectedInterests: InterestId[] } }
  | { code: "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA"; evidence: AffectedCandidates & {
      fields: ("visitDuration" | "operatingHours" | "routeTravelTime" | "entryAccess")[];
      observedConfidence: DataConfidence[];
      access?: { entryId: string | null; unusableConnectionIds: string[]; candidates: { poiId: string; path: string[] | null; minutes: number | null; confidence: DataConfidence }[] };
    } }
  | { code: "OUTSIDE_VERIFIED_OPENING_HOURS"; evidence: AffectedCandidates & {
      visitDate: string; selectedStartTime: ClockTime;
      windows: { poiId: POIId; opens: ClockTime | null; closes: ClockTime | null; closed: boolean }[];
    } }
  | { code: "INSUFFICIENT_AVAILABLE_TIME"; evidence: AffectedCandidates & {
      availableMinutes: number;
      /** Minimum among the rejected single-stop simulations, including opening waits. Not a global feasibility guarantee. */
      minimumRequiredMinutes: number;
      requirements: { poiId: POIId; minutes: number; confidence: DataConfidence }[];
    } }
  | { code: "VERIFIED_BUDGET_EXCEEDED"; evidence: AffectedCandidates & {
      visitorBudgetJOD: number; minimumVerifiedRequiredCostJOD: number; currency: "JOD";
      costBasis: "verified-lower-bound";
    } }
  | { code: "CURRENT_SELECTION_FAILED"; evidence: { stage: "scheduling" | "hard-gate" | "selection"; failedCheckCount: number } };

export type JourneyFailureExplanation = {
  /** Describes this deterministic engine attempt; never claims exhaustive global infeasibility. */
  scope: "current-engine-attempt";
  stage: FailureStage;
  primaryReason: JourneyFailureReason;
  /** Nonempty, deterministic causal order; includes primaryReason at index zero. */
  reasons: [JourneyFailureReason, ...JourneyFailureReason[]];
  suggestedActions: JourneyFailureAction[];
};
export type JourneyFailure = LegacyJourneyFailure & JourneyFailureExplanation;
export type JourneyResult = JourneyResultFields & (
  | { status: "success"; failure: null }
  | { status: Exclude<JourneyStatus, "success">; failure: JourneyFailure }
);
