import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";
import assert from "node:assert/strict";
import { test } from "node:test";
import { clockTimeToMinutes } from "@/lib/time";
import type { InterestId, JourneyPreferences } from "@/types/journey";
import { resolveEffectiveOperatingDay } from "../operating-hours";
import { petraConnections, petraOperations, petraPOIs, petraPricing } from "../petra-data";
import type {
  DestinationPricing,
  HeritagePOI,
  KnownConfidence,
  OperatingWindow,
  POIConnection,
  PricingRule,
} from "../types";
import { describeCostFeasibility, hasVerifiedPricing } from "./cost-messaging";
import { generateJourney, generateJourneyFromDataset } from "./generate-journey";
import { rankCandidates } from "./scoring";
import type { JourneyDataset, JourneyResult } from "./types";

const petra: JourneyDataset = {
  pois: petraPOIs,
  entryPoint: petraEntryPoint, entryConnections: petraEntryConnections, connections: petraConnections,
  pricing: petraPricing,
  siteAccess: petraOperations.siteAccess,
};

const VISIT_DATE = "2026-12-01";

function prefs(overrides: Partial<JourneyPreferences> = {}): JourneyPreferences {
  return {
    destination: "petra",
    visitorCategory: "international",
    visitDate: VISIT_DATE,
    startTime: "09:00",
    availableMinutes: 240,
    interests: ["history"],
    budgetJOD: 80,
    ...overrides,
  };
}

const run = (overrides: Partial<JourneyPreferences> = {}, dataset = petra) =>
  generateJourneyFromDataset(prefs(overrides), dataset);

const sourced = <T,>(value: T, confidence: KnownConfidence = "demo") => ({
  value,
  provenance: { confidence, sourceName: "test", sourceUrl: "https://example.org", retrievedOn: "2026-09-01" },
});

function poi(id: string, minutes: number, tags: InterestId[], extra: Partial<HeritagePOI> = {}): HeritagePOI {
  return { ...petraPOIs[0], id, name: id, interestTags: tags, visitDuration: sourced({ recommendedMinutes: minutes }), ...extra };
}

function link(from: string, to: string, minutes: number): POIConnection {
  return { ...petraConnections[0], id: `${from}--${to}`, fromPOIId: from, toPOIId: to, travelMinutes: sourced(minutes) };
}

function window(
  id: string,
  hours: { opens: string; closes: string } | null,
  appliesTo: OperatingWindow["appliesTo"] = { kind: "date-range", from: "2026-01-01", to: "2026-12-31" },
  confidence: KnownConfidence = "demo",
): OperatingWindow {
  return { id, appliesTo, hours, provenance: sourced(null, confidence).provenance };
}

const schedule = (...windows: OperatingWindow[]) =>
  sourced(
    { timezone: "Asia/Amman", windows },
    windows.every((w) => w.provenance.confidence === "verified") ? "verified" : "demo",
  );

const dataset = (
  pois: HeritagePOI[],
  connections: POIConnection[] = [],
  pricing: DestinationPricing = petraPricing,
): JourneyDataset => ({ pois, connections, pricing, entryPoint: { ...petraEntryPoint, id: "test-entry" }, entryConnections: pois.map(p => ({ ...link("test-entry", p.id, 0), bidirectional: false, travelMinutes: sourced(0, "verified") })) });

const ELIGIBILITY = "official-class-a";

function pricingWith(
  rules: Omit<PricingRule, "destinationId" | "provenance" | "eligibilityId" | "ticketType">[],
  options: { mapping?: "mapped" | "unmapped" | "ambiguous"; confidence?: KnownConfidence } = {},
): DestinationPricing {
  const confidence = options.confidence ?? "verified";
  const provenance = sourced(null, confidence).provenance;
  const mapping = options.mapping ?? "mapped";
  return {
    destinationId: "petra",
    eligibilityCategories: [
      { id: ELIGIBILITY, destinationId: "petra", label: "Class A", provenance },
      { id: "official-class-b", destinationId: "petra", label: "Class B", provenance },
    ],
    visitorCategoryMappings: {
      international:
        mapping === "unmapped"
          ? { status: "unmapped", notes: "test" }
          : {
              status: "mapped",
              eligibilityIds: mapping === "ambiguous" ? [ELIGIBILITY, "official-class-b"] : [ELIGIBILITY],
              provenance,
            },
    },
    rules: rules.flatMap((rule) =>
      [ELIGIBILITY, "official-class-b"].map((eligibilityId) => ({
        ...rule,
        id: `${rule.id}-${eligibilityId}`,
        destinationId: "petra",
        eligibilityId,
        ticketType: "one-day",
        provenance,
      })),
    ),
  };
}

const included = sourced({ model: "included-in-destination-ticket" as const }, "verified");

function assertValidSuccess(result: JourneyResult) {
  assert.equal(result.status, "success");
  assert.ok(result.stops.length > 0);
  assert.ok(result.totalJourneyMinutes <= result.requestedPreferences.availableMinutes);
}

const scenarios: Partial<JourneyPreferences>[] = [
  {},
  { availableMinutes: 30 },
  { availableMinutes: 60, interests: ["photography"], startTime: "06:30" },
  { availableMinutes: 120, interests: ["adventure", "photography"] },
  { availableMinutes: 480, interests: ["architecture", "culture"], startTime: "13:15" },
  { availableMinutes: 720, interests: ["history", "photography", "culture", "architecture", "adventure"] },
];

test("A. determinism: same input and dataset produce identical results", async () => {
  for (const scenario of scenarios) {
    assert.deepEqual(run(scenario), run(scenario));
  }
  assert.deepEqual(await generateJourney(prefs()), run());
});

test("B. successful journeys never exceed available time", () => {
  for (const scenario of scenarios) {
    const result = run(scenario);
    if (result.status === "success") assertValidSuccess(result);
  }
  for (let minutes = 30; minutes <= 720; minutes += 15) {
    assertValidSuccess(run({ availableMinutes: minutes, interests: ["history", "adventure"] }));
  }
});

test("C. interest ranking prefers stronger matches", () => {
  const { ranked } = rankCandidates(
    petraPOIs.map((p, datasetIndex) => ({
      poi: p,
      datasetIndex,
      visitMinutes: 10,
      availability: { status: "unverified", reason: "availability-unknown" },
    })),
    ["adventure", "photography"],
  );
  for (let i = 1; i < ranked.length; i++) assert.ok(ranked[i - 1].score >= ranked[i].score);
  assert.deepEqual(ranked.slice(0, 3).map((c) => c.poi.id), [
    "petra-siq",
    "petra-high-place-of-sacrifice",
    "petra-monastery",
  ]);

  const result = run(
    { availableMinutes: 30, interests: ["history", "photography"] },
    dataset([poi("a", 20, ["history"]), poi("b", 20, ["history", "photography"])], [link("a", "b", 5)]),
  );
  assert.deepEqual(result.stops.map((s) => s.poiId), ["b"]);
  assert.match(result.stops[0].selectionReason, /History and Photography/);
});

test("D. a short visit selects fewer stops than a longer one", () => {
  const short = run({ availableMinutes: 60 });
  const long = run({ availableMinutes: 360 });
  assertValidSuccess(short);
  assertValidSuccess(long);
  assert.ok(short.stops.length < long.stops.length);
  assert.ok(long.stops.length < petraPOIs.length, "does not simply select every POI");
});

test("E. impossible duration returns no-feasible-journey", () => {
  const result = run({ availableMinutes: 30 }, dataset([poi("a", 45, ["history"]), poi("b", 60, ["history"])]));
  assert.equal(result.status, "no-feasible-journey");
  assert.equal(result.failure?.code, "insufficient-time");
  assert.equal(result.failure?.minimumRequiredMinutes, 45);
  assert.deepEqual(result.stops, []);
  assert.equal(result.endTime, null);
});

test("H. unresolved routes are handled safely, never invented", () => {
  const unknownRoute: POIConnection = {
    ...link("a", "c", 0),
    travelMinutes: { value: null, provenance: { confidence: "unknown", sourceName: "test" } },
  };
  const result = run(
    { availableMinutes: 300 },
    dataset([poi("a", 20, ["history"]), poi("b", 20, ["history"]), poi("c", 20, ["history"])], [link("a", "b", 5), unknownRoute]),
  );
  assertValidSuccess(result);
  assert.deepEqual(result.stops.map((s) => s.poiId).sort(), ["a", "b"]);
  assert.equal(result.totalTravelMinutes, 5);
  assert.ok(result.diagnostics.exclusions.some((e) => e.poiId === "c" && e.reason === "no-usable-route"));
});

test("I. no duplicate stops", () => {
  for (const scenario of scenarios) {
    const ids = run(scenario).stops.map((s) => s.poiId);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("J. offsets, clock times and totals are internally consistent", () => {
  for (const scenario of scenarios) {
    const result = run(scenario);
    assert.equal(
      result.totalJourneyMinutes,
      result.totalVisitMinutes + result.totalTravelMinutes + result.totalWaitMinutes,
    );
    const start = clockTimeToMinutes(result.startTime)!;
    let clock = 0;
    for (const stop of result.stops) {
      assert.equal(stop.arrivalOffsetMinutes, clock + stop.travelFromPreviousMinutes);
      assert.equal(stop.visitStartOffsetMinutes, stop.arrivalOffsetMinutes + stop.waitBeforeVisitMinutes);
      assert.equal(stop.departureOffsetMinutes, stop.visitStartOffsetMinutes + stop.visitMinutes);
      const absolute = start + stop.visitStartOffsetMinutes;
      assert.equal(stop.visitStartTime.dayOffset, Math.floor(absolute / 1440));
      assert.equal(clockTimeToMinutes(stop.visitStartTime.time), absolute % 1440);
      clock = stop.departureOffsetMinutes;
    }
    if (result.stops.length) {
      assert.equal(clock, result.totalJourneyMinutes);
      assert.deepEqual(result.endTime, result.stops.at(-1)!.departureTime);
    }
  }
});

test("K. tampered preferences are rejected before execution", () => {
  const tampered: Partial<JourneyPreferences>[] = [
    { availableMinutes: -10 },
    { availableMinutes: Number.NaN },
    { availableMinutes: 5 },
    { interests: ["alien" as InterestId] },
    { interests: [] },
    { budgetJOD: -1 },
    { visitorCategory: "vip" as JourneyPreferences["visitorCategory"] },
    { destination: "wadi-rum" },
    { visitDate: "2026-02-30" },
    { startTime: "25:00" },
    { startTime: "9am" },
    { startTime: "" },
  ];
  for (const scenario of tampered) {
    const result = run(scenario);
    assert.equal(result.status, "invalid-preferences", JSON.stringify(scenario));
    assert.deepEqual(result.stops, []);
  }
});

test("L. unknown availability is never represented as confirmed open", () => {
  const unknownHours = petraPOIs.find((p) => p.availability.provenance.confidence === "unknown")!.availability;
  const noOperationalData: JourneyDataset = {
    ...petra,
    siteAccess: undefined,
    pois: petraPOIs.map((p) => ({ ...p, availability: unknownHours })),
  };
  const result = run({}, noOperationalData);
  assertValidSuccess(result);
  assert.ok(result.stops.every((s) => s.availability.status === "unverified"));
  assert.equal(result.operational.status, "not-fully-verified");
  assert.equal(result.operational.verifiedStopCount, 0);
  assert.equal(result.totalWaitMinutes, 0);

  const noWindowForDate = poi("gap", 20, ["history"], {
    availability: schedule(window("summer", { opens: "08:00", closes: "18:00" }, { kind: "date-range", from: "2026-06-01", to: "2026-08-31" })),
  });
  const gap = run({}, dataset([noWindowForDate]));
  assert.equal(gap.stops[0].availability.status, "unverified");
});

test("M. explicitly closed dates are excluded", () => {
  const closedTuesday = poi("closed", 20, ["history"], {
    availability: schedule(window("tue-closed", null, { kind: "date-range", from: "2026-01-01", to: "2026-12-31", weekdays: ["tuesday"] })),
  });
  const result = run({}, dataset([closedTuesday, poi("open", 20, ["history"])]));
  assert.deepEqual(result.stops.map((s) => s.poiId), ["open"]);
  assert.ok(result.diagnostics.exclusions.some((e) => e.poiId === "closed" && e.reason === "closed-on-visit-date"));

  const onlyClosed = run({}, dataset([closedTuesday]));
  assert.equal(onlyClosed.status, "no-feasible-journey");
  assert.equal(onlyClosed.failure?.code, "all-closed-on-visit-date");
});

test("N. arriving before opening waits; the wait counts against available time", () => {
  const opensAtTen = poi("late", 30, ["history"], {
    availability: schedule(window("day", { opens: "10:00", closes: "17:00" })),
  });
  const result = run({ availableMinutes: 120 }, dataset([opensAtTen]));
  assertValidSuccess(result);
  const [stop] = result.stops;
  assert.equal(stop.waitBeforeVisitMinutes, 60);
  assert.equal(stop.visitStartTime.time, "10:00");
  assert.equal(stop.departureTime.time, "10:30");
  assert.equal(result.totalJourneyMinutes, 90);
  assert.equal(stop.availability.status, "within-operating-window");

  const tooShort = run({ availableMinutes: 60 }, dataset([opensAtTen]));
  assert.equal(tooShort.status, "no-feasible-journey");
});

test("O. visits must finish before closing", () => {
  const closesEarly = poi("early", 30, ["history"], {
    availability: schedule(window("day", { opens: "06:00", closes: "09:20" })),
  });
  const result = run({}, dataset([closesEarly, poi("open", 20, ["history"])]));
  assert.deepEqual(result.stops.map((s) => s.poiId), ["open"]);
  assert.ok(result.diagnostics.exclusions.some((e) => e.poiId === "early" && e.reason === "outside-operating-hours"));

  const only = run({}, dataset([closesEarly]));
  assert.equal(only.status, "no-feasible-journey");
  assert.equal(only.failure?.code, "outside-operating-hours");

  for (const scenario of scenarios) {
    for (const stop of run(scenario).stops) {
      if (stop.availability.status !== "within-operating-window") continue;
      const start = clockTimeToMinutes(stop.visitStartTime.time)!;
      assert.ok(start >= stop.availability.opensMinutes);
      assert.ok(start + stop.visitMinutes <= stop.availability.closesMinutes);
    }
  }
});

test("P. a single-date rule overrides a date range", () => {
  const holiday = poi("site", 30, ["history"], {
    availability: schedule(
      window("season", { opens: "06:00", closes: "18:00" }),
      window("holiday", null, { kind: "date", date: VISIT_DATE }),
    ),
  });
  assert.equal(run({}, dataset([holiday])).failure?.code, "all-closed-on-visit-date");
  assert.equal(run({ visitDate: "2026-12-02" }, dataset([holiday])).status, "success");
});

test("Q. operational status is verified only with verified windows", () => {
  const verified = poi("v", 20, ["history"], {
    availability: schedule(window("day", { opens: "06:00", closes: "18:00" }, undefined, "verified")),
  });
  const demoHours = poi("d", 20, ["history"], {
    availability: schedule(window("day", { opens: "06:00", closes: "18:00" })),
  });
  const siteAccess = schedule(window("site", { opens: "06:00", closes: "18:00" }, undefined, "verified"));
  const withSite = (d: JourneyDataset): JourneyDataset => ({ ...d, siteAccess });

  assert.equal(run({}, withSite(dataset([verified]))).operational.status, "verified");
  // Verified POI hours alone are not enough when site hours are unknown.
  assert.equal(run({}, dataset([verified])).operational.status, "not-fully-verified");

  const mixed = run({}, withSite(dataset([verified, demoHours], [link("v", "d", 5)])));
  assert.equal(mixed.stops.length, 2);
  assert.equal(mixed.operational.status, "not-fully-verified");
  assert.deepEqual(mixed.operational.unverifiedStopIds, ["d"]);
});

test("R. unknown or unresolved pricing never becomes 0", () => {
  const result = run();
  assertValidSuccess(result);
  assert.notEqual(result.cost.status, "verified-within-budget");
  assert.equal(result.cost.totalJOD, null);
  for (const line of result.cost.lines) {
    if (line.status !== "known") assert.ok(!("amountJOD" in line) || line.amountJOD !== 0);
  }
  assert.ok(result.cost.lines.every((line) => line.status !== "known"));
});

test("Spec E. Jordanian official pricing resolves when unambiguous", () => {
  const result = run({ visitorCategory: "jordanian" });
  assertValidSuccess(result);
  assert.equal(result.cost.eligibility.status, "resolved");
  const entry = result.cost.lines.find((line) => line.item === "destination-entry")!;
  assert.equal(entry.status, "known");
  assert.equal(entry.status === "known" && entry.amountJOD, 1);
  // Only actual planned cost records are assessed; this is not the full trip total.
  assert.equal(result.cost.totalJOD, 1);
  assert.equal(result.cost.status, "verified-within-budget");
});

test("Spec F. international pricing stays unresolved without eligibility details", () => {
  const result = run({ visitorCategory: "international" });
  // With the eligibility questions in place, an unanswered international visitor is
  // waiting on the first question rather than unmappable.
  assert.deepEqual(result.cost.eligibility, {
    status: "incomplete",
    pendingQuestionId: "residentInJordan",
  });
  assert.equal(result.cost.status, "insufficient-information");
  assert.equal(result.cost.totalJOD, null);
  const entry = result.cost.lines.find((line) => line.item === "destination-entry")!;
  assert.equal(entry.status, "insufficient-information");
});

test("Spec A/B. 2026 summer and winter site windows resolve", () => {
  const unknownPOI = petraPOIs.find((p) => p.availability.provenance.confidence === "unknown")!;
  const on = (isoDate: string) =>
    resolveEffectiveOperatingDay({ siteAccess: petraOperations.siteAccess, poiAvailability: unknownPOI.availability, isoDate });

  const summer = on("2026-07-15");
  assert.equal(summer.status, "open");
  assert.ok(summer.status === "open" && summer.opens === "06:00" && summer.closes === "18:00");
  assert.ok(summer.status === "open" && summer.basis === "site-only" && summer.confidence === "verified");

  const winter = on("2026-12-01");
  assert.ok(winter.status === "open" && winter.opens === "06:30" && winter.closes === "17:00");

  assert.equal(on("2027-06-01").status, "unknown");
});

test("Spec C. a verified POI window narrows the site window", () => {
  const treasury = petraPOIs.find((p) => p.id === "petra-treasury")!;
  assert.equal(treasury.availability.provenance.confidence, "verified");
  const day = resolveEffectiveOperatingDay({
    siteAccess: petraOperations.siteAccess,
    poiAvailability: treasury.availability,
    isoDate: "2026-07-15",
  });
  assert.ok(day.status === "open" && day.basis === "site-and-poi");
  assert.ok(day.status === "open" && day.opens === "06:30" && day.closes === "17:00");

  const narrow = resolveEffectiveOperatingDay({
    siteAccess: schedule(window("site", { opens: "06:00", closes: "18:00" }, undefined, "verified")),
    poiAvailability: schedule(window("poi", { opens: "08:00", closes: "12:00" }, undefined, "verified")),
    isoDate: VISIT_DATE,
  });
  assert.ok(narrow.status === "open" && narrow.opens === "08:00" && narrow.closes === "12:00");
});

test("Spec D. verified POIs are never scheduled outside the effective window", () => {
  for (const scenario of [
    { startTime: "06:30", availableMinutes: 720 },
    { startTime: "15:30", availableMinutes: 240 },
    { visitDate: "2026-07-15", startTime: "06:00", availableMinutes: 720 },
  ] as Partial<JourneyPreferences>[]) {
    const result = run({ ...scenario, interests: ["history", "architecture", "photography", "culture", "adventure"] });
    const start = clockTimeToMinutes(result.requestedPreferences.startTime)!;
    for (const stop of result.stops) {
      if (stop.availability.status !== "within-operating-window") continue;
      assert.ok(start + stop.visitStartOffsetMinutes >= stop.availability.opensMinutes, stop.poiId);
      assert.ok(start + stop.departureOffsetMinutes <= stop.availability.closesMinutes, stop.poiId);
    }
  }
});

test("Spec H. Main Trail relationships are VERIFIED while travel minutes stay DEMO", () => {
  const trailEdges = petraConnections.filter((c) => c.relationship.value?.kind === "official-trail");
  assert.ok(trailEdges.length > 0);
  assert.ok(trailEdges.every((c) => c.relationship.provenance.confidence === "verified"));
  assert.ok(petraConnections.every((c) => c.travelMinutes.provenance.confidence === "demo"));
  const prototype = petraConnections.filter((c) => c.relationship.value?.kind === "prototype-link");
  assert.ok(prototype.every((c) => c.relationship.provenance.confidence !== "verified"));
});

test("S. prices that exist but cannot be applied are insufficient information", () => {
  const entryOnly = [{ id: "entry", item: { kind: "destination-entry" as const }, amountJOD: 50 }];
  const site = poi("site", 20, ["history"], { pricing: included });

  const unmapped = run({}, dataset([site], [], pricingWith(entryOnly, { mapping: "unmapped" })));
  assert.equal(unmapped.status, "success");
  assert.equal(unmapped.cost.status, "insufficient-information");
  assert.equal(unmapped.cost.totalJOD, null);
  assert.equal(unmapped.cost.lines[0].status, "insufficient-information");

  const ambiguous = run({}, dataset([site], [], pricingWith(entryOnly, { mapping: "ambiguous" })));
  assert.equal(ambiguous.cost.status, "insufficient-information");
  assert.equal(ambiguous.cost.eligibility.status, "ambiguous");
  assert.equal(ambiguous.cost.totalJOD, null);
});

test("T. verified prices resolve through eligibility and rules", () => {
  const entryOnly = [{ id: "entry", item: { kind: "destination-entry" as const }, amountJOD: 50 }];
  const site = poi("site", 20, ["history"], { pricing: included });
  const result = run({}, dataset([site], [], pricingWith(entryOnly)));
  assert.equal(result.cost.status, "verified-within-budget");
  assert.equal(result.cost.totalJOD, 50);
  assert.equal(result.cost.eligibility.status, "resolved");

  const demoPrices = run({}, dataset([site], [], pricingWith(entryOnly, { confidence: "demo" })));
  assert.equal(demoPrices.cost.status, "unverified");
  assert.equal(demoPrices.cost.knownSubtotalJOD, 50);

  const outOfValidity = pricingWith([{ ...entryOnly[0], validTo: "2026-06-30" }]);
  assert.equal(run({}, dataset([site], [], outOfValidity)).cost.lines[0].status, "unknown");
});

test("U. verified over-budget prices are a hard constraint", () => {
  const pricey = poi("pricey", 20, ["history"], { pricing: sourced({ model: "separate-ticket" as const }, "verified") });
  const cheap = poi("cheap", 20, ["history"], { pricing: included });
  const rules = [
    { id: "entry", item: { kind: "destination-entry" as const }, amountJOD: 50 },
    { id: "pricey", item: { kind: "poi-ticket" as const, poiId: "pricey" }, amountJOD: 500 },
  ];
  const onlyPricey = run({}, dataset([pricey], [], pricingWith(rules)));
  assert.equal(onlyPricey.status, "no-feasible-journey");
  assert.equal(onlyPricey.failure?.code, "exceeds-budget");

  const both = run({}, dataset([pricey, cheap], [link("pricey", "cheap", 5)], pricingWith(rules)));
  assert.deepEqual(both.stops.map((s) => s.poiId), ["cheap"]);
  assert.ok(both.diagnostics.exclusions.some((e) => e.poiId === "pricey" && e.reason === "exceeds-verified-budget"));
});

test("data quality discloses mixed confidence and DEMO reliance", () => {
  const result = run();
  assert.ok(result.dataQuality.usesDemoData);
  assert.equal(result.dataQuality.fullyVerified, false);
  assert.ok(result.dataQuality.counts.verified > 0);
  assert.ok(result.dataQuality.counts.demo > 0);
});

test("missing visit durations yield insufficient-data", () => {
  const noDuration = poi("x", 10, ["history"], {
    visitDuration: { value: null, provenance: { confidence: "unknown", sourceName: "test" } },
  });
  const result = run({}, dataset([noDuration]));
  assert.equal(result.status, "insufficient-data");
  assert.equal(result.failure?.code, "no-plannable-pois");
});

const jod = (amount: number) => `${amount} JOD`;

test("U. partially verified pricing says some prices are verified but total is unconfirmed", () => {
  const source = structuredClone(petra);
  source.pois.forEach(poi => { poi.pricing = sourced({ model: "separate-ticket" as const }, "verified"); });
  const result = run({ visitorCategory: "jordanian" }, source);
  assert.equal(result.cost.status, "unverified");
  assert.ok(hasVerifiedPricing(result.cost));
  const message = describeCostFeasibility(result.cost, jod);
  assert.equal(
    message.notice,
    "Some pricing information is verified, but the total journey cost cannot yet be confirmed.",
  );
  assert.match(message.body, /Some pricing information is verified/);
  assert.doesNotMatch(`${message.title} ${message.body} ${message.notice}`, /have not been verified/);
});

test("V. pricing with no verified lines says pricing is not yet fully verified", () => {
  const site = poi("site", 20, ["history"], { pricing: included });
  const entryOnly = [{ id: "entry", item: { kind: "destination-entry" as const }, amountJOD: 50 }];
  const demoPrices = run({}, dataset([site], [], pricingWith(entryOnly, { confidence: "demo" })));
  assert.equal(demoPrices.cost.status, "unverified");
  assert.equal(hasVerifiedPricing(demoPrices.cost), false);
  assert.equal(
    describeCostFeasibility(demoPrices.cost, jod).notice,
    "Pricing information has not yet been fully verified.",
  );

  const noRules = run({}, dataset([site], [], pricingWith([])));
  assert.equal(noRules.cost.status, "unverified");
  assert.equal(hasVerifiedPricing(noRules.cost), false);
  assert.equal(noRules.cost.totalJOD, null);
  assert.equal(
    describeCostFeasibility(noRules.cost, jod).notice,
    "Pricing information has not yet been fully verified.",
  );
});

test("W. insufficient-information pricing asks for additional visitor information", () => {
  const result = run({ visitorCategory: "international" });
  assert.equal(result.cost.status, "insufficient-information");
  const message = describeCostFeasibility(result.cost, jod);
  assert.equal(
    message.notice,
    "Additional visitor information is required to determine the applicable official ticket price.",
  );
  assert.match(message.body, /Additional visitor information is required/);
  assert.equal(result.cost.totalJOD, null);
});

// Explainable Failure V1: synthetic constraints isolate causal gates without changing Petra facts.
function semanticFailure(result: JourneyResult) {
  assert.notEqual(result.status, "success");
  assert.ok(result.failure);
  return result.failure;
}
const verifiedHours = (opens = "08:00", closes = "17:00") =>
  schedule(window("verified-hours", { opens, closes }, undefined, "verified"));
const verifiedVisit = (minutes: number) => sourced({ recommendedMinutes: minutes }, "verified");

test("explainable failure A/H: normal and short valid journeys have null failure", () => {
  const normal = run({ visitorCategory: "jordanian", visitDate: "2026-10-16", startTime: "08:00" });
  assertValidSuccess(normal);
  assert.equal(normal.failure, null);
  const short = run({ availableMinutes: 480 }, dataset([poi("only", 20, ["history"])]));
  assert.equal(short.status, "success");
  assert.equal(short.stops.length, 1);
  assert.equal(short.totalJourneyMinutes, 20);
  assert.equal(short.failure, null);
});

test("explainable failure B: late start uses verified closing evidence and earlier-start action", () => {
  const site = poi("verified", 20, ["history"], { availability: verifiedHours() });
  const f = semanticFailure(run({ startTime: "17:00" }, dataset([site])));
  assert.equal(f.primaryReason.code, "OUTSIDE_VERIFIED_OPENING_HOURS");
  assert.deepEqual(f.primaryReason.evidence, {
    candidateIds: ["verified"], affectedCandidateCount: 1, visitDate: VISIT_DATE, selectedStartTime: "17:00",
    windows: [{ poiId: "verified", opens: "08:00", closes: "17:00", closed: false }],
  });
  assert.deepEqual(f.suggestedActions, ["START_EARLIER"]);
  assert.equal(f.scope, "current-engine-attempt");
});

test("explainable failure C: minimum duration includes the opening wait, not just the visit", () => {
  const site = poi("wait", 20, ["history"], { availability: verifiedHours("10:00", "17:00"), visitDuration: verifiedVisit(20) });
  const f = semanticFailure(run({ startTime: "09:00", availableMinutes: 30 }, dataset([site])));
  assert.equal(f.primaryReason.code, "INSUFFICIENT_AVAILABLE_TIME");
  if (f.primaryReason.code !== "INSUFFICIENT_AVAILABLE_TIME") return;
  assert.equal(f.primaryReason.evidence.minimumRequiredMinutes, 80);
  assert.equal(f.primaryReason.evidence.requirements[0].confidence, "verified");
  assert.equal(f.minimumRequiredMinutes, 80);
  assert.deepEqual(f.suggestedActions, ["INCREASE_AVAILABLE_TIME"]);
});

test("explainable failure D: only verified cost proves budget failure, even with unknown ticket lines", () => {
  const site = poi("site", 20, ["history"]); // unknown POI price remains unknown
  const d = dataset([site], [], pricingWith([{ id: "entry", item: { kind: "destination-entry" }, amountJOD: 50 }]));
  const f = semanticFailure(run({ budgetJOD: 20 }, d));
  assert.equal(f.primaryReason.code, "VERIFIED_BUDGET_EXCEEDED");
  assert.deepEqual(f.primaryReason.evidence, { candidateIds: ["site"], affectedCandidateCount: 1,
    visitorBudgetJOD: 20, minimumVerifiedRequiredCostJOD: 50, currency: "JOD", costBasis: "verified-lower-bound" });
  assert.deepEqual(f.suggestedActions, ["INCREASE_BUDGET"]);
});

test("explainable failure E/F: unknown prices and unresolved international eligibility do not block success", () => {
  for (const mapping of ["mapped", "ambiguous", "unmapped"] as const) {
    const d = dataset([poi("site", 20, ["history"])], [], pricingWith([], { mapping }));
    const result = run({ budgetJOD: 1 }, d);
    assert.equal(result.status, "success");
    assert.equal(result.failure, null);
    assert.equal(result.cost.totalJOD, null);
  }
  const international = run({ visitorCategory: "international" });
  assert.equal(international.status, "success");
  assert.equal(international.cost.eligibility.status, "incomplete");
  assert.equal(international.failure, null);
});

test("explainable failure G: missing durations block at the data gate, not budget or hours", () => {
  const site = poi("missing", 20, ["history"], { visitDuration: { value: null, provenance: { confidence: "unknown", sourceName: "test" } } });
  const f = semanticFailure(run({ budgetJOD: 1, startTime: "23:00" }, dataset([site])));
  assert.equal(f.stage, "data-eligibility");
  assert.equal(f.primaryReason.code, "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA");
  assert.deepEqual(f.primaryReason.evidence, { candidateIds: ["missing"], affectedCandidateCount: 1, fields: ["visitDuration"], observedConfidence: ["unknown"] });
  assert.equal(f.reasons.length, 1);
});

test("explainable failure I/J: mixed rejection reasons retain stable causal order and exact evidence", () => {
  const closed = poi("late", 20, ["history"], { availability: verifiedHours(), visitDuration: verifiedVisit(20) });
  const long = poi("long", 60, ["history"]);
  const priced = poi("priced", 20, ["history"], { pricing: sourced({ model: "separate-ticket" as const }, "verified") });
  const d = dataset([closed, long, priced], [], pricingWith([
    { id: "entry", item: { kind: "destination-entry" }, amountJOD: 0 },
    { id: "ticket", item: { kind: "poi-ticket", poiId: "priced" }, amountJOD: 50 },
  ]));
  const p = { startTime: "17:00", availableMinutes: 30, budgetJOD: 20 };
  const first = run(p, d), f = semanticFailure(first);
  assert.equal(f.code, "selection-failed"); // mixed failures are no longer mislabeled as time only
  assert.deepEqual(f.reasons.map(r => r.code), ["OUTSIDE_VERIFIED_OPENING_HOURS", "INSUFFICIENT_AVAILABLE_TIME", "VERIFIED_BUDGET_EXCEEDED"]);
  assert.deepEqual(f.primaryReason, f.reasons[0]);
  assert.deepEqual(f.suggestedActions, ["START_EARLIER", "INCREASE_AVAILABLE_TIME", "INCREASE_BUDGET"]);
  assert.deepEqual(run(p, d), first);
});

test("explainable failure confidence: DEMO/ESTIMATED hours do not become verified closure", () => {
  for (const confidence of ["demo", "estimated"] as const) {
    const site = poi("unverified", 20, ["history"], {
      availability: schedule(window("hours", { opens: "08:00", closes: "17:00" }, undefined, confidence)),
      visitDuration: verifiedVisit(20),
    });
    const f = semanticFailure(run({ startTime: "17:00" }, dataset([site])));
    assert.equal(f.primaryReason.code, "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA");
    assert.ok(f.reasons.every(r => r.code !== "OUTSIDE_VERIFIED_OPENING_HOURS"));
    assert.deepEqual(f.suggestedActions, ["REVIEW_PREFERENCES"]);
  }
});

test("explainable failure confidence: a DEMO duration cannot prove a pre-closing verified operational failure", () => {
  const site = poi("demo-duration", 45, ["history"], { availability: verifiedHours() });
  const f = semanticFailure(run({ startTime: "16:30" }, dataset([site])));
  assert.equal(f.primaryReason.code, "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA");
  assert.deepEqual(f.primaryReason.evidence, { candidateIds: ["demo-duration"], affectedCandidateCount: 1,
    fields: ["visitDuration"], observedConfidence: ["demo"] });
});

test("explainable failure confidence: unknown hours remain successful/unverified, not closed", () => {
  const result = run({ startTime: "23:00" }, dataset([poi("unknown", 20, ["history"])]));
  assert.equal(result.status, "success");
  assert.equal(result.failure, null);
  assert.equal(result.stops[0].availability.status, "unverified");
});

test("explainable failure confidence: demo price exceeding budget is not a verified budget failure", () => {
  const d = dataset([poi("site", 20, ["history"], { pricing: included })], [], pricingWith([
    { id: "entry", item: { kind: "destination-entry" }, amountJOD: 500 },
  ], { confidence: "demo" }));
  const r = run({ budgetJOD: 20 }, d);
  assert.equal(r.status, "success");
  assert.equal(r.failure, null);
  assert.equal(r.cost.status, "unverified");
});

test("explainable failure early gates: invalid input, absent candidates and unmatched interests stay distinct", () => {
  const invalid = semanticFailure(run({ availableMinutes: 0 }));
  assert.equal(invalid.primaryReason.code, "INVALID_PREFERENCES");
  assert.deepEqual(invalid.primaryReason.evidence, { fields: ["availableMinutes"] });
  const empty = semanticFailure(run({}, dataset([])));
  assert.equal(empty.primaryReason.code, "NO_ELIGIBLE_LOCATIONS");
  assert.equal(empty.stage, "candidates");
  const unmatched = semanticFailure(run({ interests: ["adventure"] }, dataset([poi("history", 20, ["history"])])));
  assert.equal(unmatched.primaryReason.code, "NO_MATCHING_INTERESTS");
  assert.equal(unmatched.stage, "ranking");
});

test("explainable failure closure: date closures retain confidence and do not suggest an earlier start", () => {
  for (const confidence of ["verified", "demo"] as const) {
    const site = poi("closed", 20, ["history"], { availability: schedule(window("closure", null, undefined, confidence)) });
    const f = semanticFailure(run({}, dataset([site])));
    assert.equal(f.stage, "operational-filtering");
    assert.equal(f.primaryReason.code, confidence === "verified" ? "OUTSIDE_VERIFIED_OPENING_HOURS" : "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA");
    assert.deepEqual(f.suggestedActions, ["REVIEW_PREFERENCES"]);
  }
});

test("explainable failure action safety: a visit longer than the entire window cannot be fixed by starting earlier", () => {
  const site = poi("too-long", 90, ["history"], { visitDuration: verifiedVisit(90), availability: verifiedHours("09:00", "10:00") });
  const f = semanticFailure(run({ startTime: "09:00" }, dataset([site])));
  assert.equal(f.primaryReason.code, "OUTSIDE_VERIFIED_OPENING_HOURS");
  assert.deepEqual(f.suggestedActions, ["REVIEW_PREFERENCES"]);
});

test("explainable failure time confidence: demo duration stays explicitly modeled rather than verified", () => {
  const f = semanticFailure(run({ availableMinutes: 30 }, dataset([poi("demo-long", 60, ["history"])])));
  assert.equal(f.primaryReason.code, "INSUFFICIENT_AVAILABLE_TIME");
  if (f.primaryReason.code === "INSUFFICIENT_AVAILABLE_TIME") assert.equal(f.primaryReason.evidence.requirements[0].confidence, "demo");
});

test("explainable failure integrity: final hard-gate rejection does not invent a budget/time cause", () => {
  const result = run({}, dataset([
    poi("duplicate", 20, ["history"], { availability: verifiedHours() }),
    poi("duplicate", 20, ["history"], { availability: schedule(window("closure", null, undefined, "verified")) }),
  ]));
  const f = semanticFailure(result);
  assert.equal(f.code, "hard-gate-failed");
  assert.equal(f.stage, "hard-gate");
  assert.equal(f.primaryReason.code, "CURRENT_SELECTION_FAILED");
  assert.ok(f.primaryReason.code === "CURRENT_SELECTION_FAILED" && f.primaryReason.evidence.failedCheckCount > 0);
  assert.equal(f.scope, "current-engine-attempt");
});

test("explainable failure greedy scope: a short accepted seed stays success despite a fuller disconnected alternative", () => {
  const seed = poi("seed", 30, ["history", "architecture"]);
  const a = poi("a", 20, ["history"]), b = poi("b", 20, ["history"]);
  const result = run({ interests: ["history", "architecture"], availableMinutes: 90 }, dataset([seed, a, b], [link("a", "b", 10)]));
  assert.equal(result.status, "success");
  assert.deepEqual(result.stops.map(s => s.poiId), ["seed"]);
  assert.equal(result.failure, null);
  const alternative = run({ interests: ["history", "architecture"], availableMinutes: 90 }, dataset([a, b], [link("a", "b", 10)]));
  assert.equal(alternative.totalJourneyMinutes, 50);
  assert.equal(alternative.stops.length, 2);
});

test("explainable failure data evidence: invalid known duration preserves its actual confidence", () => {
  const f = semanticFailure(run({}, dataset([poi("invalid-duration", 0, ["history"], { visitDuration: verifiedVisit(0) })])));
  assert.equal(f.primaryReason.code, "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA");
  if (f.primaryReason.code === "INSUFFICIENT_VERIFIED_OPERATIONAL_DATA") assert.deepEqual(f.primaryReason.evidence.observedConfidence, ["verified"]);
});

test("admission repair: production archaeological stops create no invented monetary items", () => {
  const before = structuredClone(petra);
  for (const [category, overnight, amount] of [["jordanian", "yes", 1], ["international", "yes", 50], ["international", "no", 90]] as const) {
    const result = run({ visitorCategory: category, budgetJOD: 100, pricingEligibility: { residentInJordan: "no", temporaryPassportHolder: "no", arabNationality: "no", staysOvernightInJordan: overnight } });
    assertValidSuccess(result);
    assert.equal(result.cost.lines.length, 1);
    assert.equal(result.cost.lines[0].item, "destination-entry");
    assert.equal(result.cost.verifiedSubtotalJOD, amount);
    assert.equal(result.cost.totalJOD, amount);
    assert.equal(result.cost.unknownLineCount, 0);
    assert.equal(result.dataQuality.byField.pricing.unknown, 0);
  }
  assert.deepEqual(petra, before);
  assert.ok(petra.pois.every(poi => poi.pricing.value === null));
});
test("admission repair: applicable POI price rule is evaluated even without a POI model", () => {
  const site = poi("charge", 20, ["history"]);
  const prices = pricingWith([
    { id: "entry", item: { kind: "destination-entry" }, amountJOD: 50 },
    { id: "charge", item: { kind: "poi-ticket", poiId: "charge" }, amountJOD: 7 },
  ]);
  const result = run({}, dataset([site], [], prices));
  assertValidSuccess(result);
  assert.equal(result.cost.lines.length, 2);
  assert.equal(result.cost.totalJOD, 57);
  assert.equal(result.cost.lines[1].status, "known");
  assert.equal(result.cost.lines[1].status === "known" && result.cost.lines[1].amountJOD, 7);
});
test("admission repair: explicit separate cost without a price remains unresolved, not zero", () => {
  const site = poi("charge", 20, ["history"], { pricing: sourced({ model: "separate-ticket" as const }, "verified") });
  const prices = pricingWith([{ id: "entry", item: { kind: "destination-entry" }, amountJOD: 50 }]);
  const result = run({}, dataset([site], [], prices));
  assertValidSuccess(result);
  assert.equal(result.cost.lines[1].status, "unknown");
  assert.ok(!("amountJOD" in result.cost.lines[1]));
  assert.equal(result.cost.totalJOD, null);
});
test("admission repair: inactive POI rule does not turn an unpriced stop into a charge", () => {
  const site = poi("charge", 20, ["history"]);
  const prices = pricingWith([
    { id: "entry", item: { kind: "destination-entry" }, amountJOD: 50 },
    { id: "old-charge", item: { kind: "poi-ticket", poiId: "charge" }, amountJOD: 7, validTo: "2025-12-31" },
  ]);
  const result = run({}, dataset([site], [], prices));
  assertValidSuccess(result);
  assert.equal(result.cost.lines.length, 1);
});
test("admission repair: unverified real charges keep their amount but do not prove budget failure", () => {
  const site = poi("charge", 20, ["history"]);
  const prices = pricingWith([
    { id: "entry", item: { kind: "destination-entry" }, amountJOD: 50 },
    { id: "charge", item: { kind: "poi-ticket", poiId: "charge" }, amountJOD: 100 },
  ]);
  prices.rules.filter(rule => rule.item.kind === "poi-ticket").forEach(rule => { rule.provenance = { ...rule.provenance, confidence: "demo" }; });
  const result = run({}, dataset([site], [], prices));
  assertValidSuccess(result);
  assert.equal(result.cost.verifiedSubtotalJOD, 50);
  assert.equal(result.cost.knownSubtotalJOD, 150);
  assert.equal(result.cost.status, "unverified");
});
