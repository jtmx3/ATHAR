import { destinations } from "@/lib/destinations";
import type { DestinationId } from "@/types/destination";
import {
  interestOptions,
  visitorCategories,
  type InterestId,
  type VisitorCategory,
} from "@/types/journey";
import { getHeritageDataset } from "./data-access";
import { geoCoordinateIssues } from "./geo";
import {
  dataConfidenceLevels,
  weekdays,
  type DestinationPricing,
  type HeritagePOI,
  type OperatingWindow,
  type POIConnection,
  type Provenance,
  type RouteGeometry,
  type SourcedValue,
} from "./types";

/** Lowercase kebab-case; `--` is allowed as the from/to separator in connection IDs. */
const SPATIAL_ID_PATTERN = /^[a-z0-9]+(?:-{1,2}[a-z0-9]+)*$/;

export type IntegrityIssue = {
  /** Record the issue belongs to, e.g. a POI or connection ID. */
  recordId: string;
  field: string;
  message: string;
};

export type ValidationContext = {
  destinationIds: DestinationId[];
  interestIds: InterestId[];
  visitorCategories: VisitorCategory[];
};

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_DATE_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

/** Accepts only real calendar dates in YYYY-MM-DD form (rejects e.g. 2026-13-01 or 2026-02-30). */
const ISO_DATE_PATTERN = {
  test(value: string): boolean {
    if (!ISO_DATE_SHAPE.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  },
};
const PLACEHOLDER_SOURCES = new Set(["ATHAR prototype placeholder", "Not yet sourced"]);

function provenanceIssues(provenance: Provenance): string[] {
  const issues: string[] = [];
  if (!dataConfidenceLevels.includes(provenance.confidence)) {
    issues.push(`unsupported confidence "${provenance.confidence}"`);
  }
  if (provenance.retrievedOn && !ISO_DATE_PATTERN.test(provenance.retrievedOn)) {
    issues.push("retrievedOn must be YYYY-MM-DD");
  }
  if (provenance.confidence === "verified") {
    const sourceName = provenance.sourceName.trim();
    if (!sourceName || PLACEHOLDER_SOURCES.has(sourceName)) {
      issues.push("VERIFIED value has no real source name");
    }
    if (!provenance.sourceUrl && !provenance.retrievedOn) {
      issues.push("VERIFIED value needs a source URL or retrieval date");
    }
  }
  return issues;
}

function sourcedValueIssues(field: SourcedValue<unknown>): string[] {
  const issues = provenanceIssues(field.provenance);
  const isUnknown = field.provenance.confidence === "unknown";
  if (field.value === null && !isUnknown) {
    issues.push("missing value must be marked UNKNOWN");
  }
  if (field.value !== null && isUnknown) {
    issues.push("value is present but marked UNKNOWN");
  }
  return issues;
}

function windowIssues(windows: OperatingWindow[]): string[] {
  const issues: string[] = [];
  for (const window of windows) {
    const label = `window "${window.id}"`;
    for (const message of provenanceIssues(window.provenance)) issues.push(`${label}: ${message}`);
    if ((window.provenance.confidence as string) === "unknown") {
      issues.push(`${label}: operating windows must carry known provenance`);
    }
    const rule = window.appliesTo;
    if (rule.kind === "date") {
      if (!ISO_DATE_PATTERN.test(rule.date)) issues.push(`${label}: invalid date "${rule.date}"`);
    } else if (rule.kind === "date-range") {
      if (!ISO_DATE_PATTERN.test(rule.from) || !ISO_DATE_PATTERN.test(rule.to)) {
        issues.push(`${label}: invalid date range`);
      } else if (rule.from > rule.to) {
        issues.push(`${label}: date range ends before it starts`);
      }
      if (rule.weekdays && rule.weekdays.some((day) => !weekdays.includes(day))) {
        issues.push(`${label}: unsupported weekday`);
      }
    }
    const hours = window.hours;
    if (hours) {
      if (!TIME_PATTERN.test(hours.opens) || !TIME_PATTERN.test(hours.closes)) {
        issues.push(`${label}: invalid opening time ${hours.opens}-${hours.closes}`);
      } else if (hours.opens >= hours.closes) {
        issues.push(`${label}: closes at or before it opens (overnight windows are not supported)`);
      }
    }
  }
  return issues;
}

function pricingIssues(pricing: DestinationPricing, context: ValidationContext): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const add = (recordId: string, field: string, message: string) =>
    issues.push({ recordId, field, message });

  if (!context.destinationIds.includes(pricing.destinationId)) {
    add(pricing.destinationId, "destinationId", `unknown destination "${pricing.destinationId}"`);
  }
  const eligibilityIds = new Set(pricing.eligibilityCategories.map((c) => c.id));
  issues.push(...duplicateIdIssues(pricing.eligibilityCategories.map((c) => c.id), "eligibilityId"));
  issues.push(...duplicateIdIssues(pricing.rules.map((r) => r.id), "ruleId"));

  for (const category of pricing.eligibilityCategories) {
    for (const message of provenanceIssues(category.provenance)) add(category.id, "provenance", message);
    if (!category.label.trim()) add(category.id, "label", "eligibility class has no label");
  }
  for (const [visitorCategory, mapping] of Object.entries(pricing.visitorCategoryMappings)) {
    if (!context.visitorCategories.includes(visitorCategory as VisitorCategory)) {
      add(visitorCategory, "visitorCategoryMappings", "unsupported visitor category");
    }
    if (mapping?.status === "matchers") {
      const field = "visitorCategoryMappings";
      for (const message of provenanceIssues(mapping.provenance)) add(visitorCategory, field, message);
      if (new Set(mapping.questions).size !== mapping.questions.length) {
        add(visitorCategory, field, "a question is listed more than once");
      }
      const asked = new Set<string>(mapping.questions);
      for (const matcher of mapping.matchers) {
        for (const message of provenanceIssues(matcher.provenance)) add(visitorCategory, field, message);
        if (!eligibilityIds.has(matcher.eligibilityId)) {
          add(visitorCategory, field, `matcher references missing eligibility class "${matcher.eligibilityId}"`);
        }
        if (matcher.conditions.length === 0) {
          add(visitorCategory, field, `matcher for "${matcher.eligibilityId}" has no conditions`);
        }
        for (const condition of matcher.conditions) {
          if (!asked.has(condition.questionId)) {
            add(visitorCategory, field, `matcher uses unasked question "${condition.questionId}"`);
          }
        }
      }
      for (const rule of mapping.precedence) {
        for (const message of provenanceIssues(rule.provenance)) add(visitorCategory, field, message);
        if (rule.provenance.confidence !== "verified") {
          add(visitorCategory, field, `precedence for "${rule.preferredId}" is not verified and is ignored`);
        }
        for (const id of [rule.preferredId, ...rule.overIds]) {
          if (!eligibilityIds.has(id)) add(visitorCategory, field, `precedence references missing eligibility class "${id}"`);
        }
      }
    }
    if (mapping?.status === "mapped") {
      for (const message of provenanceIssues(mapping.provenance)) {
        add(visitorCategory, "visitorCategoryMappings", message);
      }
      for (const id of mapping.eligibilityIds) {
        if (!eligibilityIds.has(id)) {
          add(visitorCategory, "visitorCategoryMappings", `references missing eligibility class "${id}"`);
        }
      }
    }
  }
  for (const rule of pricing.rules) {
    for (const message of provenanceIssues(rule.provenance)) add(rule.id, "provenance", message);
    if (!eligibilityIds.has(rule.eligibilityId)) {
      add(rule.id, "eligibilityId", `references missing eligibility class "${rule.eligibilityId}"`);
    }
    if (!Number.isFinite(rule.amountJOD) || rule.amountJOD < 0) {
      add(rule.id, "amountJOD", `invalid price ${rule.amountJOD}`);
    }
    for (const bound of [rule.validFrom, rule.validTo]) {
      if (bound && !ISO_DATE_PATTERN.test(bound)) add(rule.id, "validity", `invalid date "${bound}"`);
    }
    if (rule.validFrom && rule.validTo && rule.validFrom > rule.validTo) {
      add(rule.id, "validity", "validity ends before it starts");
    }
  }
  return issues;
}

function validatePOI(
  poi: HeritagePOI,
  context: ValidationContext,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const add = (field: string, message: string) =>
    issues.push({ recordId: poi.id, field, message });

  if (!context.destinationIds.includes(poi.destinationId)) {
    add("destinationId", `unknown destination "${poi.destinationId}"`);
  }
  if (poi.interestTags.length === 0) {
    add("interestTags", "POI has no interest tags");
  }
  for (const tag of poi.interestTags) {
    if (!context.interestIds.includes(tag)) {
      add("interestTags", `unsupported interest "${tag}"`);
    }
  }
  if (new Set(poi.interestTags).size !== poi.interestTags.length) {
    add("interestTags", "duplicate interest tag");
  }

  const sourcedFields = {
    coordinates: poi.coordinates,
    visitDuration: poi.visitDuration,
    availability: poi.availability,
    pricing: poi.pricing,
    interpretation: poi.interpretation,
  } satisfies Record<string, SourcedValue<unknown>>;
  for (const [field, value] of Object.entries(sourcedFields)) {
    for (const message of sourcedValueIssues(value)) add(field, message);
  }

  if (poi.accessBasis) {
    for (const message of sourcedValueIssues(poi.accessBasis)) add("accessBasis", message);
    if (poi.accessBasis.value !== null && poi.accessBasis.value !== "INHERITED_SITE_WINDOW") add("accessBasis", "unsupported access basis");
    if (poi.accessBasis.value !== null && (!poi.accessBasis.provenance.sourceUrl || !poi.accessBasis.provenance.retrievedOn)) add("accessBasis", "inherited access needs source URL and verification date");
    if (poi.accessBasis.value !== null && poi.availability.value !== null) add("accessBasis", "independent schedule must not be labeled inherited");
  }
  if (poi.coordinates.provenance.confidence === "verified" && (!poi.coordinates.provenance.sourceUrl || !poi.coordinates.provenance.retrievedOn)) add("coordinates", "verified coordinates need source URL and verification date");
  if (poi.monumentProvenance) for (const message of provenanceIssues(poi.monumentProvenance)) add("monumentProvenance", message);

  if (!SPATIAL_ID_PATTERN.test(poi.id)) add("id", `malformed ID "${poi.id}"`);
  if (poi.coordinates.value !== null) {
    for (const message of geoCoordinateIssues(poi.coordinates.value)) add("coordinates", message);
  }

  const duration = poi.visitDuration.value;
  if (duration && !(Number.isFinite(duration.recommendedMinutes) && duration.recommendedMinutes >= 0)) {
    add("visitDuration", `invalid duration ${duration.recommendedMinutes}`);
  }

  const schedule = poi.availability.value;
  if (schedule) {
    if (!schedule.timezone.trim()) add("availability", "schedule has no timezone");
    for (const message of windowIssues(schedule.windows)) add("availability", message);
    for (const message of duplicateIdIssues(schedule.windows.map((w) => w.id), "window")) {
      add("availability", message.message);
    }
  }

  return issues;
}

function validateConnection(
  connection: POIConnection,
  poisById: Map<string, HeritagePOI>,
  context: ValidationContext,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const add = (field: string, message: string) =>
    issues.push({ recordId: connection.id, field, message });

  if (!context.destinationIds.includes(connection.destinationId)) {
    add("destinationId", `unknown destination "${connection.destinationId}"`);
  }
  for (const field of ["fromPOIId", "toPOIId"] as const) {
    const poi = poisById.get(connection[field]);
    if (!poi) {
      add(field, `references missing POI "${connection[field]}"`);
    } else if (poi.destinationId !== connection.destinationId) {
      add(field, `POI "${poi.id}" belongs to another destination`);
    }
  }
  if (!SPATIAL_ID_PATTERN.test(connection.id)) add("id", `malformed ID "${connection.id}"`);
  if (connection.fromPOIId === connection.toPOIId) {
    add("toPOIId", "connection points to itself");
  }
  for (const message of sourcedValueIssues(connection.travelMinutes)) {
    add("travelMinutes", message);
  }
  const minutes = connection.travelMinutes.value;
  if (minutes !== null && !(Number.isFinite(minutes) && minutes >= 0)) {
    add("travelMinutes", `invalid travel time ${minutes}`);
  }
  return issues;
}

function validateRouteGeometry(
  geometry: RouteGeometry,
  connectionsById: Map<string, POIConnection>,
  context: ValidationContext,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const add = (field: string, message: string) =>
    issues.push({ recordId: geometry.id, field, message });

  if (!SPATIAL_ID_PATTERN.test(geometry.id)) add("id", `malformed ID "${geometry.id}"`);
  if (!context.destinationIds.includes(geometry.destinationId)) {
    add("destinationId", `unknown destination "${geometry.destinationId}"`);
  }
  const connection = connectionsById.get(geometry.connectionId);
  if (!connection) {
    add("connectionId", `references missing connection "${geometry.connectionId}"`);
  } else if (connection.destinationId !== geometry.destinationId) {
    add("connectionId", `connection "${connection.id}" belongs to another destination`);
  }
  for (const message of provenanceIssues(geometry.provenance)) add("provenance", message);
  if ((geometry.provenance.confidence as string) === "unknown") {
    add("provenance", "a recorded geometry must carry known provenance; omit the record instead");
  }
  if (!Array.isArray(geometry.path) || geometry.path.length < 2) {
    add("path", "geometry needs at least two points");
  } else {
    geometry.path.forEach((point, index) => {
      for (const message of geoCoordinateIssues(point)) add("path", `point ${index}: ${message}`);
    });
  }
  return issues;
}

function duplicateIdIssues(ids: string[], field: string): IntegrityIssue[] {
  const seen = new Set<string>();
  const issues: IntegrityIssue[] = [];
  for (const id of ids) {
    if (seen.has(id)) issues.push({ recordId: id, field, message: `duplicate ID "${id}"` });
    seen.add(id);
  }
  return issues;
}

/** Context built from the registries the rest of ATHAR already uses. */
export function getProjectValidationContext(): ValidationContext {
  return {
    destinationIds: destinations.map((destination) => destination.slug),
    interestIds: interestOptions.map((option) => option.value),
    visitorCategories: visitorCategories.map((category) => category.value),
  };
}

/** Validates the dataset currently served by the data-access layer. */
export function validateProjectDataset(): IntegrityIssue[] {
  return validateHeritageDataset(getHeritageDataset(), getProjectValidationContext());
}

export function validateHeritageDataset(
  dataset: {
    pois: HeritagePOI[];
    connections: POIConnection[];
    pricing?: DestinationPricing[];
    routeGeometries?: RouteGeometry[];
  },
  context: ValidationContext,
): IntegrityIssue[] {
  const poisById = new Map(dataset.pois.map((poi) => [poi.id, poi]));
  const connectionsById = new Map(dataset.connections.map((c) => [c.id, c]));
  const geometries = dataset.routeGeometries ?? [];
  const geometryIssues = [
    ...duplicateIdIssues(geometries.map((g) => g.id), "routeGeometryId"),
    ...duplicateIdIssues(geometries.map((g) => g.connectionId), "routeGeometry.connectionId"),
    ...geometries.flatMap((g) => validateRouteGeometry(g, connectionsById, context)),
  ];
  const pricingIssueList = (dataset.pricing ?? []).flatMap((pricing) => {
    const issues = pricingIssues(pricing, context);
    for (const rule of pricing.rules) {
      if (rule.item.kind !== "poi-ticket") continue;
      const poi = poisById.get(rule.item.poiId);
      if (!poi) {
        issues.push({ recordId: rule.id, field: "item", message: `references missing POI "${rule.item.poiId}"` });
      } else if (poi.pricing.value?.model !== "separate-ticket") {
        issues.push({ recordId: rule.id, field: "item", message: `POI "${poi.id}" is not separately ticketed` });
      }
    }
    return issues;
  });
  return [
    ...pricingIssueList,
    ...duplicateIdIssues(dataset.pois.map((poi) => poi.id), "id"),
    ...duplicateIdIssues(dataset.connections.map((c) => c.id), "id"),
    ...dataset.pois.flatMap((poi) => validatePOI(poi, context)),
    ...dataset.connections.flatMap((connection) =>
      validateConnection(connection, poisById, context),
    ),
    ...geometryIssues,
  ];
}
