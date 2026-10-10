import { petraEntryPoint, petraEntryConnections } from "@/lib/journey/petra-entry";
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  preferencesToSearchParams,
  sanitizeEligibilityAnswers,
  searchParamsToRawPreferences,
  validatePreferences,
} from "@/lib/journey-preferences";
import type { PricingEligibilityAnswers, VisitorCategory } from "@/types/journey";
import { describeCostFeasibility } from "./engine/cost-messaging";
import { generateJourneyFromDataset } from "./engine/generate-journey";
import { petraConnections, petraOperations, petraPOIs, petraPricing } from "./petra-data";
import {
  eligibilityLabel,
  eligibilityQuestionFlow,
  previewEntryPrice,
  resolveEligibility,
  verifiedPriceSources,
} from "./pricing";
import type { DestinationPricing } from "./types";

test("malformed eligibility answers are dropped", () => {
  const answers = sanitizeEligibilityAnswers("petra", "international", {
    residentInJordan: "maybe",
  });
  assert.deepEqual(answers, {});
});

test("eligibility answers are ignored for Jordanian visitors", () => {
  const answers = sanitizeEligibilityAnswers("petra", "jordanian", { residentInJordan: "yes" });
  assert.deepEqual(answers, {});
});

test("international visitors without answers have no resolved price class", () => {
  assert.equal(eligibilityLabel(petraPricing, "international", {}), null);
});

type Answers = Required<PricingEligibilityAnswers>;
const answersFor = (overrides: Partial<Answers>): Answers => ({
  residentInJordan: "no",
  temporaryPassportHolder: "no",
  arabNationality: "no",
  staysOvernightInJordan: "no",
  ...overrides,
});
const resolve = (answers: PricingEligibilityAnswers) =>
  resolveEligibility(petraPricing, "international", answers);
const preview = (visitorCategory: VisitorCategory, answers: PricingEligibilityAnswers) =>
  previewEntryPrice({
    pricing: petraPricing,
    visitorCategory,
    answers,
    visitDate: "2026-12-01",
    visitDays: 1,
  });

test("Jordanian visitors remain uniquely resolved with a verified preview", () => {
  const resolution = resolveEligibility(petraPricing, "jordanian", {});
  assert.equal(resolution.status, "resolved");
  assert.equal(preview("jordanian", {}).status, "verified");
});

test("every question is asked even after an early yes", () => {
  const flow = eligibilityQuestionFlow(petraPricing, "international", { residentInJordan: "yes" });
  assert.equal(flow.pending, "temporaryPassportHolder");
  assert.equal(resolve({ residentInJordan: "yes" }).status, "incomplete");
  assert.equal(preview("international", { residentInJordan: "yes" }).status, "hidden");
});

test("answering only 'no' to the special classes resolves one accommodation class", () => {
  const nonAccommodated = resolve(answersFor({}));
  assert.equal(nonAccommodated.status, "resolved");
  assert.equal(eligibilityLabel(petraPricing, "international", answersFor({})), "Non-Accommodated Visitors in Jordan");

  const accommodated = resolve(answersFor({ staysOvernightInJordan: "yes" }));
  assert.equal(accommodated.status, "resolved");
  assert.notEqual(
    accommodated.status === "resolved" && accommodated.eligibilityId,
    nonAccommodated.status === "resolved" && nonAccommodated.eligibilityId,
  );
  assert.equal(preview("international", answersFor({ staysOvernightInJordan: "yes" })).status, "verified");
});

test("a resident, Arab, or temporary passport holder resolves only when exactly one class matches", () => {
  // Every international visitor also answers the overnight question, which always
  // matches an accommodation class, so these are never unique on current data.
  for (const key of ["residentInJordan", "arabNationality", "temporaryPassportHolder"] as const) {
    for (const stays of ["yes", "no"] as const) {
      const resolution = resolve(answersFor({ [key]: "yes", staysOvernightInJordan: stays }));
      assert.equal(resolution.status, "ambiguous", `${key} + stays=${stays}`);
      assert.equal(resolution.status === "ambiguous" && resolution.eligibilityIds.length, 2);
    }
  }
});

for (const [name, overrides] of [
  ["Resident + Arab", { residentInJordan: "yes", arabNationality: "yes" }],
  ["Arab + Accommodated", { arabNationality: "yes", staysOvernightInJordan: "yes" }],
  ["Temporary Passport + Resident", { temporaryPassportHolder: "yes", residentInJordan: "yes" }],
  ["Temporary Passport + Arab", { temporaryPassportHolder: "yes", arabNationality: "yes" }],
] as const) {
  test(`${name} does not use arbitrary precedence`, () => {
    const answers = answersFor(overrides);
    const resolution = resolve(answers);
    assert.equal(resolution.status, "ambiguous");
    assert.equal(eligibilityLabel(petraPricing, "international", answers), null);
    const pricePreview = preview("international", answers);
    assert.equal(pricePreview.status, "ambiguous");
    assert.ok(!("amountJOD" in pricePreview));
  });
}

test("a verified precedence rule could resolve an overlap; an unverified one never does", () => {
  const mapping = petraPricing.visitorCategoryMappings.international;
  assert.ok(mapping?.status === "matchers");
  const [resident, arab] = ["petra-resident", "petra-arab"];
  const withPrecedence = (confidence: "verified" | "estimated"): DestinationPricing => ({
    ...petraPricing,
    visitorCategoryMappings: {
      ...petraPricing.visitorCategoryMappings,
      international: {
        ...mapping,
        matchers: mapping.matchers.filter((m) => m.eligibilityId === resident || m.eligibilityId === arab),
        precedence: [
          {
            preferredId: resident,
            overIds: [arab],
            provenance: { ...mapping.provenance, confidence },
          },
        ],
      },
    },
  });
  const answers = answersFor({ residentInJordan: "yes", arabNationality: "yes" });
  const verified = resolveEligibility(withPrecedence("verified"), "international", answers);
  assert.equal(verified.status === "resolved" && verified.eligibilityId, resident);
  assert.equal(resolveEligibility(withPrecedence("estimated"), "international", answers).status, "ambiguous");
});

test("ambiguous eligibility never produces a zero or verified journey cost", () => {
  const result = generateJourneyFromDataset(
    {
      destination: "petra",
      visitorCategory: "international",
      visitDate: "2026-12-01",
      startTime: "09:00",
      availableMinutes: 240,
      interests: ["history"],
      budgetJOD: 80,
      pricingEligibility: answersFor({ residentInJordan: "yes", arabNationality: "yes" }),
    },
    {
      pois: petraPOIs,
      entryPoint: petraEntryPoint, entryConnections: petraEntryConnections, connections: petraConnections,
      pricing: petraPricing,
      siteAccess: petraOperations.siteAccess,
    },
  );
  const { cost } = result;
  assert.equal(cost.eligibility.status, "ambiguous");
  assert.equal(cost.status, "insufficient-information");
  assert.equal(cost.totalJOD, null);
  assert.equal(cost.verifiedSubtotalJOD === 0 && cost.status !== "insufficient-information", false);
  const message = describeCostFeasibility(cost, (amount) => `${amount} JOD`);
  assert.match(message.body, /More than one official Petra pricing category/);
  assert.doesNotMatch(`${message.title} ${message.body}`, /petra-|JOD\b/);
});

test("eligibility answers survive a URL round-trip, including ambiguous ones", () => {
  for (const answers of [answersFor({}), answersFor({ residentInJordan: "yes", arabNationality: "yes" })]) {
    const params = preferencesToSearchParams({
      destination: "petra",
      visitorCategory: "international",
      visitDate: "2026-12-01",
      startTime: "09:00",
      availableMinutes: 240,
      interests: ["history"],
      budgetJOD: 80,
      pricingEligibility: answers,
    });
    const raw = searchParamsToRawPreferences(Object.fromEntries(params));
    const result = validatePreferences(raw, { today: "2026-09-29" });
    assert.ok(result.ok);
    assert.deepEqual(result.preferences.pricingEligibility, answers);
  }
});

test("verified price sources come only from verified rules with URLs", () => {
  const rule = petraPricing.rules.find((candidate) => candidate.provenance.confidence === "verified");
  assert.ok(rule, "Petra should have at least one verified pricing rule");
  const sources = verifiedPriceSources(petraPricing, [rule.id, rule.id, null, "missing-rule"]);
  assert.equal(sources.length, 1);
  assert.match(sources[0].sourceUrl, /^https:\/\//);
});
