# Journey Report V1 — domain projection

## Purpose and integration

`buildJourneyReport(result, dataset, spatialView?)` returns `JourneyReport | null`.
Use the SAME dataset snapshot that generated `result`. A failed result returns null immediately;
Explainable Journey Failure remains its sole explanation system. Successful results are not modified
or augmented. Prompt 4 can load the existing dataset and call this helper after generation.
The successful /journey page now renders the report after the existing visualization.

The current data flow is Planner -> validated preferences -> engine candidate/data/operational gates
-> +1 per matched interest, stable ranking -> routed greedy insertion -> clock scheduling and verified
budget checks -> final hard gate -> JourneyResult. The current page passes that one result to totals,
Timeline/Stories, the shared Map/3D explorer, and the report cost presentation. Report V1 is an additional projection
of the same result, not a second planning path.

No engine, ranker, selector, scheduler, router, or pricing evaluator is invoked by the report.
Names and source metadata are looked up from the provided dataset. The existing `resolveOperatingDay`
helper is used ONLY to identify the winning source window for a date; actual operational status/windows
remain copied from each JourneyStop. No English diagnostic strings are parsed. No network/LLM/GIS/GLB
work occurs. The returned structure is detached from inputs and deterministic (including array order).

## Contract

Exported in `types.ts`: `JourneyReport`, `JourneyReportStop`, `JourneyCostReport`, `ReportCostItem`,
`ReportFactConfidence`, `ReportCostEvaluation`, `JourneyReportLimitation`.

- `summary`: actual stop count, available/planned/unused minutes, interests, date/start/end, budget and
  visitor category. Existing totals are copied; unused minutes is the single derived subtraction.
- `selection`: scope `generated-journey-current-attempt`, `RECORDED_ROUTED_INSERTION_ORDER`,
  `globalOptimalityClaimed: false`, selected stop records and recorded exclusions.
- Each stop has name/POI/order, `relevance` (INTEREST_MATCH, exact matches and match count), separate
  `feasibility` (passed overall schedule, copied operating state, first-stop/no-inbound or actual path),
  exact arrival/start/departure, offsets, waiting, visit/travel minutes, and field-specific source confidence.
- `schedule`: actual visit/travel/wait/planned totals, without resimulation.
- `cost`: actual pricing status; resolved official class label/status/confidence; verified/unconfirmed
  item unions; engine verified subtotal; strictly qualified budget remainder; explicit ticket coverage.
- `confidence`: copies engine dataQuality/operational summaries. Optional route-geometry confidence
  comes from the already built `JourneySpatialView`. A mismatched destination/order/route view throws;
  no geometry view means `not-assessed`, not an invented physical path.
- `limitations`: deterministic semantic codes for greedy scope, modeled timing, incomplete operational,
  coordinate/story/cost data, ticket coverage, exclusion evidence, geometry and missing enrichment.

## Selection honesty and exclusions

Relevance and feasibility are different records: passing a time/hours/route check is not an assertion that
that check caused the selector to prefer this landmark. Interest matches are the actual engine matches.
Match count has a clear meaning (+1 per match); ranking position is NOT reconstructed from final route
order. Historical insertion positions/scores and full alternative search traces were not retained.

`excludedAlternatives` exposes only `diagnostics.exclusions` observed reason codes with names and scope
`recorded-current-attempt`. These codes describe constraints in that attempt; known hours/duration data
can be DEMO/ESTIMATED. An `outside-operating-hours` or `closed-on-visit-date` record MUST NOT be rendered
as verified closure. Exact rejected-trial timing/cost thresholds and confidence were not retained, so
Report V1 does not invent them. It omits legacy free-form detail. This is not an exhaustive alternatives
analysis and never says the candidate could not fit ANY journey. Prompt 4 must respect these qualifiers.

The deterministic greedy selector may miss fuller combinations. Report V1 makes no globally optimal,
best-route, best-landmark, or best-possible journey claim, even when much time remains unused.

## Admission versus archaeological stops

Cost evaluation starts from Petra admission and actual separate-ticket records. A selected POI with
unknown pricing metadata and no applicable POI price rule contributes no monetary line. This is absence
of a modeled charge, not verified free/included access. Explicit separate-ticket records with missing
prices remain unresolved; applicable POI rules still resolve normally. No production dataset records or
official prices changed. Optional services have no selected structured records and are not added.

Consequently production resolved one-day journeys now have one admission line, no placeholder POI
UNKNOWN lines, and a confirmed assessed-ticket total. Confidence pricing counts describe that admission
only. Stop order, timing, routes and underlying source confidence stay unchanged.

## Cost truthfulness

`verifiedTotalJOD` COPIES `result.cost.verifiedSubtotalJOD`. It is the sum of known VERIFIED lines only,
not the full journey cost. `verifiedItems` have numeric amounts (including actual verified included-ticket
zero lines); `unconfirmedItems` distinguish known DEMO/ESTIMATED amounts from unknown/unresolved
amounts. Unknown/unresolved amounts are null, never zero/free. Original evaluation reason/rule reference
is retained for traceability; internal rule IDs need not be displayed by Prompt 4. Official eligibility IDs
are removed from item evaluations; only the existing visitor-relevant class label/status is exposed.

`hasVerifiedPriceRecords` distinguishes zero subtotal/no price records from actual verified zero pricing.
`hasUnknownCosts` tracks UNKNOWN lines; `hasUnconfirmedCosts` ALSO includes unresolved eligibility and
known unverified prices. Item provenance is copied only from the actual price record (or included-ticket
POI pricing provenance), retaining source name/URL/retrieval date when supplied. Missing metadata is null.

`remainingAfterVerifiedCostsJOD = budgetJOD - verifiedTotalJOD` with basis `verified-costs-only`.
It is NOT final spendable budget, even when mathematically 100 - 1 = 99.

`totalJourneyCost` is either `{status: unconfirmed, amountJOD: null}` or
`{status: verified-evaluated-tickets, amountJOD: engine.totalJOD}` when engine cost is verified-within-budget.
Even that stronger case covers ONLY destination entry and selected POI tickets, not every trip expense.
Food, transport, activities, events and other expenses are not modeled. Always retain the explicit
`coverage` and `TICKET_COST_COVERAGE_ONLY` limitation. No unqualified final remaining budget exists.

Pricing eligibility is NOT resolved again or changed: copy the existing resolved class/status, look up its
official label, preserve ambiguity/incompleteness. No preferred class or cheapest-price choice is invented.
Current Petra Jordanian/International rules and all source/pricing records remain untouched.

## Confidence and provenance

Field confidence never upgrades from DEMO/ESTIMATED/UNKNOWN due to nearby verified hours or prices.
Visit durations, coordinate metadata, interpretation metadata, used connection relationship/travel-time
sources stay independent. Operational sources refer only to the resolver's used open window whose
confidence matches the recorded engine component; both site and POI components are kept separately.
Missing source/name enrichment produces null/UNKNOWN and SUPPLEMENTAL_METADATA_MISSING, while the
actual engine facts remain authoritative. Pass the original dataset snapshot; this helper is not an audit
of arbitrarily substituted dataset values.

Coordinate confidence is source metadata, not proof of measured route geometry. Optional geometry
confidence reuses the existing validated spatial projection, never schematic 3D offsets. Interpretation
text is not duplicated into the report; existing Stories retain their own source-backed content.

## Validation / deliberately deferred

Focused tests cover A–J plus partial/complete ticket pricing, actual verified zero coverage, ambiguous and
incomplete eligibility, winning seasonal sources, missing enrichment, optional geometry, detached output,
waiting/clock offsets, route copying and one-stop success. Tests use production Petra except clearly
isolated cloned/synthetic fixtures. The new test file is included in `pnpm test`.

Deferred: full historical insertion/rank trace, numeric rejected-trial evidence,
exhaustive alternatives, global optimum, full-trip cost completeness, unmodeled expense estimates,
Events, engine improvements, any changes to Map/3D/Timeline/Stories/Planner/data.

## Successful journey presentation

The page loads one JourneyDataset snapshot, generates the result using the existing pure engine,
then projects the report using that snapshot and the already-built spatial view. No second journey
or independent pricing calculation occurs. JourneyReportView is a server-rendered presentation.
It follows Timeline/Map/3D and replaces the old successful Cost Feasibility card.

Summary and Journey Cost are visible. Native details/summary disclosures contain per-stop rationale,
unconfirmed ticket items, exact field confidence counts/limitations and current-attempt alternatives.
Matched interests remain separate from schedule/route feasibility. Source links use only existing
verified HTTP(S) provenance. Unknown prices remain unknown, never zero or free; the remainder is
always labeled Available after planned verified costs and ticket-only coverage remains explicit.

Failure and missing-preferences pages do not render a report. No Planner, engine, pricing data,
Timeline, Map, Stories, 3D or cinematic implementation changes are required.
Visitor-facing confidence uses plain language about planning estimates and missing confirmation; exact
VERIFIED/DEMO/UNKNOWN counts remain in the collapsed planning data details. Full trip expenses are
explicitly excluded from planned costs. Pricing eligibility and source records remain unchanged.
