import assert from "node:assert/strict";
import { test } from "node:test";
import { getPOIsByDestination, getPOIsByInterest } from "./data-access";
import { petraConnections, petraPOIs } from "./petra-data";
import type { DestinationPricing, HeritagePOI, POIConnection } from "./types";
import {
  getProjectValidationContext,
  validateHeritageDataset,
  validateProjectDataset,
} from "./validation";

const context = getProjectValidationContext();

function issuesFor(pois: HeritagePOI[], connections: POIConnection[] = []) {
  return validateHeritageDataset({ pois, connections }, context);
}

function messages(pois: HeritagePOI[], connections: POIConnection[] = []) {
  return issuesFor(pois, connections).map((issue) => `${issue.field}: ${issue.message}`);
}

const base = petraPOIs[0];

test("current dataset has no integrity issues", () => {
  assert.deepEqual(validateProjectDataset(), []);
});

test("Petra dataset contains 10-15 POIs and only sourced claims are VERIFIED", async () => {
  const pois = await getPOIsByDestination("petra");
  assert.ok(pois.length >= 10 && pois.length <= 15);
  // Named official map pins require direct source/date; unresolved cluster remains DEMO.
  assert.equal(pois.filter(poi => poi.coordinates.provenance.confidence === "verified").length, 13);
  assert.equal(pois.find(poi => poi.id === "petra-royal-tombs")!.coordinates.provenance.confidence, "demo");
  assert.ok(pois.every((poi) => poi.visitDuration.provenance.confidence === "demo"));
  assert.ok(pois.every((poi) => poi.pricing.provenance.confidence !== "verified"));
  assert.ok(pois.every((poi) => poi.interpretation.provenance.confidence !== "verified"));
  assert.ok(petraConnections.every((c) => c.travelMinutes.provenance.confidence !== "verified"));
  for (const poi of pois.filter((p) => p.availability.provenance.confidence === "verified")) {
    assert.match(poi.availability.provenance.sourceUrl ?? "", /^https:\/\/(www\.)?visitpetra\.jo\//, poi.id);
  }
});

test("interest lookup uses planner interest IDs", async () => {
  const pois = await getPOIsByInterest("adventure", "petra");
  assert.ok(pois.length > 0);
  assert.ok(pois.every((poi) => poi.interestTags.includes("adventure")));
});

test("detects duplicate POI IDs", () => {
  assert.ok(messages([base, base]).some((m) => m.includes("duplicate ID")));
});

test("detects invalid destination IDs", () => {
  assert.ok(messages([{ ...base, destinationId: "atlantis" }]).some((m) => m.includes("unknown destination")));
});

test("detects unsupported interest IDs", () => {
  const poi = { ...base, interestTags: ["food"] } as unknown as HeritagePOI;
  assert.ok(messages([poi]).some((m) => m.includes("unsupported interest")));
});

test("detects invalid coordinates", () => {
  const poi: HeritagePOI = {
    ...base,
    coordinates: { ...base.coordinates, value: { latitude: 120, longitude: 35 } } as HeritagePOI["coordinates"],
  };
  assert.ok(messages([poi]).some((m) => m.includes("invalid latitude")));
});

test("detects negative durations", () => {
  const poi: HeritagePOI = {
    ...base,
    visitDuration: { ...base.visitDuration, value: { recommendedMinutes: -5 } } as HeritagePOI["visitDuration"],
  };
  assert.ok(messages([poi]).some((m) => m.includes("invalid duration")));
});

test("detects negative prices and invalid pricing references", () => {
  const provenance = { confidence: "demo" as const, sourceName: "test" };
  const pricing: DestinationPricing = {
    destinationId: "petra",
    eligibilityCategories: [{ id: "class-a", destinationId: "petra", label: "Class A", provenance }],
    visitorCategoryMappings: {
      international: { status: "mapped", eligibilityIds: ["class-missing"], provenance },
    },
    rules: [
      {
        id: "entry",
        destinationId: "petra",
        item: { kind: "destination-entry" },
        eligibilityId: "class-a",
        ticketType: "one-day",
        amountJOD: -1,
        provenance,
      },
      {
        id: "ticket",
        destinationId: "petra",
        item: { kind: "poi-ticket", poiId: base.id },
        eligibilityId: "class-a",
        ticketType: "one-day",
        amountJOD: 5,
        validFrom: "2026-12-31",
        validTo: "2026-01-01",
        provenance,
      },
    ],
  };
  const result = validateHeritageDataset({ pois: [base], connections: [], pricing: [pricing] }, context).map(
    (issue) => `${issue.field}: ${issue.message}`,
  );
  assert.ok(result.some((m) => m.includes("invalid price")));
  assert.ok(result.some((m) => m.includes('missing eligibility class "class-missing"')));
  assert.ok(result.some((m) => m.includes("validity ends before it starts")));
  assert.ok(result.some((m) => m.includes("is not separately ticketed")));
});

test("detects malformed operating windows", () => {
  const provenance = { confidence: "demo" as const, sourceName: "test" };
  const poi: HeritagePOI = {
    ...base,
    availability: {
      value: {
        timezone: "Asia/Amman",
        windows: [
          { id: "w", appliesTo: { kind: "date-range", from: "2026-12-31", to: "2026-01-01" }, hours: { opens: "10:00", closes: "09:00" }, provenance },
          { id: "w", appliesTo: { kind: "date", date: "2026-13-01" }, hours: null, provenance },
        ],
      },
      provenance,
    },
  };
  const result = messages([poi]);
  assert.ok(result.some((m) => m.includes("closes at or before it opens")));
  assert.ok(result.some((m) => m.includes('invalid date "2026-13-01"')));
  assert.ok(result.some((m) => m.includes("duplicate")));
});

test("detects invalid route references and duplicate route IDs", () => {
  const route = petraConnections[0];
  const broken: POIConnection = { ...route, toPOIId: "petra-missing" };
  const result = messages(petraPOIs, [route, route, broken]);
  assert.ok(result.some((m) => m.includes("references missing POI")));
  assert.ok(result.some((m) => m.includes("duplicate ID")));
});

test("detects VERIFIED values without meaningful provenance", () => {
  const poi: HeritagePOI = {
    ...base,
    coordinates: {
      value: { latitude: 30.32, longitude: 35.45 },
      provenance: { confidence: "verified", sourceName: "ATHAR prototype placeholder" },
    },
  };
  const result = messages([poi]);
  assert.ok(result.some((m) => m.includes("no real source name")));
  assert.ok(result.some((m) => m.includes("source URL or retrieval date")));
});

test("detects values whose presence contradicts UNKNOWN", () => {
  const poi = {
    ...base,
    pricing: { value: null, provenance: { confidence: "demo", sourceName: "test" } },
  } as unknown as HeritagePOI;
  assert.ok(messages([poi]).some((m) => m.includes("must be marked UNKNOWN")));
});
