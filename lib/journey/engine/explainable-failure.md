# Explainable Journey Failure V1 — domain contract

The existing engine version is `journey-engine/v2`; selection is still the existing single-seed greedy cheapest-insertion algorithm. This change does not implement a new planner or search strategy.

## Architecture and evidence

Preferences -> existing validation -> destination candidates -> usable visit durations -> effective site/POI operating-day filtering -> interest ranking -> greedy routed insertion with clock simulation -> duration check -> verified-budget check -> scheduling -> independent final hard gate -> JourneyResult.

Existing `diagnostics.exclusions` retain POI IDs and exclusion categories. Previously, empty-selection failures kept only a unanimous budget/hours category; every mixed rejection fell through to insufficient time. The reported minimum used only visit duration, losing opening waits. Scheduling returns null and final hard gate returns free-form issue strings.

`explain-failure.ts` projects existing rejected candidates into semantic reasons. For an empty selector no seed was accepted, so its rejected insertion trials are single stops. The diagnostic repeats those single-stop simulations read-only to recover the actual modeled duration including opening waits, and repeats the same verified-cost resolution only for actual budget rejections. This does not accept candidates, rerank them, alter routes, or retry planning. Successful results receive no new fields and retain `failure: null`.

## Result contract

`JourneyResult` is now a discriminated union over the existing statuses:

- `success`: `failure: null`.
- `invalid-preferences`, `insufficient-data`, `no-feasible-journey`: required `JourneyFailure`.

Failure adds `scope: current-engine-attempt`, `stage`, `primaryReason`, a nonempty `reasons` tuple, and `suggestedActions`. Reasons include the primary reason at index zero. Their evidence is a discriminated union, not an arbitrary JSON/debug dump. Existing `code`, `message`, `issues`, and other legacy fields remain for compatibility with the unchanged failure UI. Prompt 2 should consume the semantic reason/action contract rather than legacy copy. No new polished user-facing messages are generated.

## Reasons and evidence

| Code | Evidence |
| --- | --- |
| INVALID_PREFERENCES | Invalid preference field names |
| NO_ELIGIBLE_LOCATIONS | Zero destination candidate count, affected IDs/count |
| NO_MATCHING_INTERESTS | Passed candidates with zero match, selected interest IDs |
| INSUFFICIENT_VERIFIED_OPERATIONAL_DATA | Blocking unusable field categories, affected IDs/count, actual observed confidence levels |
| OUTSIDE_VERIFIED_OPENING_HOURS | Date/start time, affected IDs/count, verified windows or explicit date closure |
| INSUFFICIENT_AVAILABLE_TIME | Available minutes, rejected single-stop requirements including waits, their confidence, minimum modeled requirement |
| VERIFIED_BUDGET_EXCEEDED | Visitor budget, minimum verified-cost lower bound among budget-rejected single stops, JOD currency |
| CURRENT_SELECTION_FAILED | Construction/check stage and failed-check count; no guessed specific constraint |

Minimums concern only the actually rejected single-stop trials, not all possible combinations. A verified subtotal can prove a budget violation even while other prices remain unknown; it is explicitly a lower bound, never a complete journey cost.

## Primary reason precedence

An early terminating gate is primary; later gates that were not evaluated cannot become reasons:

1. Input validation.
2. Destination candidate availability.
3. Required visit-duration data.
4. Date-level operational filtering.
5. Interest matching.
6. Empty selection: unverified operational/route-data blocker, verified operating-window blocker, modeled time blocker, verified-budget blocker, in that order.
7. Scheduling or final integrity checks: CURRENT_SELECTION_FAILED unless the preceding stages already established a cause.

Inside selection this follows evaluation order: route/window simulation precedes available-duration evaluation, which precedes verified-budget evaluation. An operational data-confidence limitation precedes a verified operational assertion to avoid presenting a mixed-confidence failure as wholly verified. IDs keep existing candidate/dataset ranking order; actions are deduplicated preserving reason order. Repeated input produces identical evidence.

No additional exclusion reasons from candidates discarded by earlier gates are presented as causes of a later failed selection: they did not participate in that attempt.

## Confidence and actions

UNKNOWN hours remain allowed/unverified by the existing engine. UNKNOWN prices remain unknown, never free or automatically unaffordable. Unresolved pricing eligibility does not block the current engine; therefore PRICING_ELIGIBILITY_UNRESOLVED and COMPLETE_PRICING_ELIGIBILITY are intentionally not emitted.

Known ESTIMATED/DEMO windows are still enforced as before. If they block generation, the explanation is a data-confidence limitation, not verified closure. Even with verified hours, a pre-closing rejection requiring an unverified visit-duration assumption is reported as a duration-data limitation. A start already at/after verified closing does not depend on that duration assumption. DEMO/ESTIMATED timing requirements carry their confidence and must not be presented by a future UI as measured/verified facts. An invalid known duration reports its actual provenance confidence instead of fabricating UNKNOWN confidence.

Supported actions: START_EARLIER, INCREASE_AVAILABLE_TIME, INCREASE_BUDGET, REVIEW_PREFERENCES. START_EARLIER is emitted only for a verified selection-time window which can contain the candidate visit at an earlier start. It is not emitted for explicit all-day closures or visits exceeding the entire window. CHANGE_VISIT_DATE is omitted because no alternative open date is evaluated. Actions identify a contributing constraint to review; none promises that adjusting it alone will generate a valid journey.

Missing hours/travel data are not categorically blockers: hours may be unverified and the first stop requires no inbound travel. Missing/unusable visit duration actually blocks eligibility. A failed scheduling/final hard gate is reported conservatively without parsing internal English strings into invented evidence.

## Greedy limitations

Every explanation has `scope: current-engine-attempt`. It says why this process stopped, never that exhaustive search has proved global infeasibility. A short/one-stop journey passing the hard gate remains success regardless of unused time or a fuller disconnected alternative. No multi-seed search was added.

## Regression matrix

Focused tests live in `engine.test.ts`, selected with `--test-name-pattern='explainable failure'`. Synthetic POIs/rules isolate constraints without adding Petra facts. Default synthetic input: Petra, international, 2026-12-01, 09:00, 240 minutes, History, 80 JOD; individual cases override below.

| Case | Actual fixture/input | Outcome |
| --- | --- | --- |
| A | Real Petra, Jordanian, 2026-10-16, 08:00 | Success, null failure |
| B | 20-minute stop, verified 08:00–17:00, start 17:00 | Verified opening-hours reason; START_EARLIER |
| C | Verified 20-minute stop, opens 10:00, start 09:00, 30 minutes | Time reason, 80 minutes required including wait |
| D | Verified 50 JOD entry, budget 20, unknown POI price | Verified-budget lower bound 50 JOD |
| E | Unknown prices, budget 1 | Success; total remains unknown |
| F | Unmapped/ambiguous pricing or real unanswered international eligibility | Success with existing pricing uncertainty |
| G | Missing duration, start 23:00, budget 1 | Data gate primary; later constraints not claimed |
| H | One 20-minute stop, 480 minutes available | Success, null failure |
| I | Verified closing rejection, 60-minute stop vs 30 available, and 50 JOD ticket vs budget 20 | Stable hours -> time -> budget reasons |
| J | Repeat I | Identical complete result |
| Confidence | DEMO/ESTIMATED hours or DEMO duration needed for pre-closing rejection | Data limitation, no verified closure claim |
| Integrity | Conflicting duplicate synthetic POI records detected by final hard gate | CURRENT_SELECTION_FAILED, hard-gate stage |
| Greedy | Isolated high-ranked 30-minute seed; disconnected two-stop alternative totals 50; 90 available | Original one-stop success preserved |

Baseline full suite: 153 tests. Before implementation, 744 real Petra successful outputs across both visitor categories, 31 interest subsets, 30/60/240/480-minute durations, and 08:00/15:11/16:30 starts were captured outside the repository. Their complete results were compared with deep equality after the change; all remained identical.
