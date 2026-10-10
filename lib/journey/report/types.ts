import type { JourneyPreferences } from "@/types/journey";
import type { DestinationId } from "@/types/destination";
import type { DataConfidence, POIId, Provenance } from "../types";
import type { JourneySpatialView } from "../spatial/journey-spatial-view";
import type { CostFeasibility, CostLine, DataQualitySummary, ExclusionReason, JourneyResult, JourneyStop, OperationalFeasibility } from "../engine/types";

type WithoutEligibilityId<T> = T extends unknown ? Omit<T, "eligibilityId"> : never;
export type ReportCostEvaluation = WithoutEligibilityId<CostLine>;
export type ReportFactConfidence = { confidence: DataConfidence; provenance: Provenance | null };
export type ReportCostItem = {
  category: CostLine["item"];
  poiId: POIId | null;
  /** null means the supplied snapshot has no name; never fabricate one. */
  name: string | null;
  provenance: Provenance | null;
  /** Includes the actual resolved rule/reference or explicit unresolved reason. */
  evaluation: ReportCostEvaluation;
} & (
  | { status: "verified"; amountJOD: number; confidence: "verified" }
  | { status: "unconfirmed-known"; amountJOD: number; confidence: "estimated" | "demo" }
  | { status: "unknown" | "unresolved"; amountJOD: null; confidence: "unknown" }
);
export type JourneyCostReport = {
  currency: "JOD";
  budgetJOD: number;
  evaluationStatus: CostFeasibility["status"];
  eligibility: { status: CostFeasibility["eligibility"]["status"]; label: string | null; confidence: DataConfidence };
  verifiedItems: Extract<ReportCostItem, { status: "verified" }>[];
  unconfirmedItems: Exclude<ReportCostItem, { status: "verified" }>[];
  /** Copies verifiedSubtotalJOD; a lower bound, not the full journey cost. */
  verifiedTotalJOD: number;
  hasVerifiedPriceRecords: boolean;
  hasUnknownCosts: boolean;
  hasUnconfirmedCosts: boolean;
  /** Budget minus verifiedTotalJOD only. Unknown/unverified expenses remain unpaid/unaccounted for. */
  remainingAfterVerifiedCostsJOD: number;
  remainingBudgetBasis: "verified-costs-only";
  /** Completeness applies only to evaluated entry/POI tickets, never all trip expenses. */
  totalJourneyCost: { status: "verified-evaluated-tickets"; amountJOD: number } | { status: "unconfirmed"; amountJOD: null };
  coverage: "destination-entry-and-selected-poi-tickets-only";
};
export type JourneyReportStop = {
  poiId: POIId;
  name: string | null;
  order: number;
  relevance: { code: "INTEREST_MATCH"; matchedInterests: JourneyStop["matchedInterests"]; matchCount: number; selectedInterestCount: number };
  /** Evidence of checks passed, separate from relevance. No claim of optimal selection. */
  feasibility: {
    time: { code: "GENERATED_SCHEDULE_WITHIN_AVAILABLE_TIME"; plannedMinutes: number; availableMinutes: number };
    operating: JourneyStop["availability"];
    route: { code: "MISSING_RECORDED_PATH" } | { code: "RECORDED_CONNECTION_PATH"; leg: NonNullable<JourneyStop["routeFromPrevious"]> };
  };
  schedule: Pick<JourneyStop, "arrivalTime" | "visitStartTime" | "departureTime" | "arrivalOffsetMinutes" | "visitStartOffsetMinutes" | "departureOffsetMinutes" | "visitMinutes" | "waitBeforeVisitMinutes" | "travelFromPreviousMinutes">;
  confidence: {
    visitDuration: ReportFactConfidence;
    coordinates: ReportFactConfidence;
    interpretation: ReportFactConfidence;
    accessEvidence: Provenance | null;
    monumentEvidence: Provenance | null;
    operatingSources: { kind: "site-hours" | "poi-hours"; provenance: Provenance }[];
    connections: { connectionId: string; relationship: ReportFactConfidence; travelTime: ReportFactConfidence }[];
  };
};
export type JourneyReportLimitation =
  | "CURRENT_SELECTION_NOT_GLOBAL_OPTIMUM"
  | "MODELED_TIMING_NOT_FULLY_VERIFIED"
  | "OPERATING_INFORMATION_NOT_FULLY_VERIFIED"
  | "COORDINATES_NOT_FULLY_VERIFIED"
  | "INTERPRETATION_NOT_FULLY_VERIFIED"
  | "COSTS_UNCONFIRMED"
  | "TICKET_COST_COVERAGE_ONLY"
  | "EXCLUSION_DETAILS_NOT_RETAINED"
  | "ROUTE_GEOMETRY_NOT_ASSESSED"
  | "ROUTE_GEOMETRY_NOT_FULLY_VERIFIED"
  | "SUPPLEMENTAL_METADATA_MISSING";
export type JourneyReport = {
  version: "journey-report/v1";
  engineVersion: JourneyResult["engineVersion"];
  destination: DestinationId;
  entry: { point: JourneyResult["entryPoint"]; access: JourneyResult["entryAccess"]; waitMinutes: number; startTime: JourneyResult["startTime"] };
  summary: {
    stopCount: number; availableMinutes: number; plannedMinutes: number; unusedMinutes: number;
    selectedInterests: JourneyPreferences["interests"]; visitDate: string; startTime: JourneyResult["startTime"];
    endTime: JourneyResult["endTime"]; budgetJOD: number; visitorCategory: JourneyPreferences["visitorCategory"];
  };
  selection: {
    scope: "generated-journey-current-attempt";
    sequencing: "RECORDED_ROUTED_INSERTION_ORDER";
    globalOptimalityClaimed: false;
    stops: JourneyReportStop[];
    /** Records of this attempt only; no rejection threshold/confidence is reconstructed from prose. */
    excludedAlternatives: { poiId: POIId; name: string | null; observedReason: ExclusionReason; scope: "recorded-current-attempt" }[];
  };
  schedule: { visitMinutes: number; travelMinutes: number; waitMinutes: number; plannedMinutes: number };
  cost: JourneyCostReport;
  confidence: {
    dataQuality: DataQualitySummary;
    operational: OperationalFeasibility;
    routeGeometry: { status: "not-assessed"; legs: [] } | { status: "provided-spatial-view"; legs: Pick<JourneySpatialView["legs"][number], "order" | "fromPoiId" | "toPoiId" | "geometryConfidence">[] };
  };
  limitations: JourneyReportLimitation[];
};
