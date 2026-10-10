import { JourneyEntryAccess } from "./journey-entry-access";
import { formatBudget } from "@/lib/journey-preferences";
import { getDestination } from "@/lib/destinations";
import { interestOptions, type InterestId } from "@/types/journey";
import type { ConfidenceCounts, DataQualityField, ExclusionReason } from "@/lib/journey/engine/types";
import type { DataConfidence, Provenance } from "@/lib/journey/types";
import type { JourneyReport, JourneyReportLimitation, ReportCostItem } from "@/lib/journey/report/types";
import { formatClock, formatMinutes, formatOperatingAccess } from "./format";

const interests = (values: InterestId[]) => values.map(value => interestOptions.find(option => option.value === value)?.label ?? value).join(" + ");
const card = "min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-7";
const disclosure = "cursor-pointer rounded-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const fieldLabels: Record<DataQualityField, string> = {
  siteHours: "Petra site operating hours", operatingHours: "Independent stop hours / unresolved schedules",
  inheritedSiteAccess: "Inherited Petra site access",
  visitDuration: "Visit durations", coordinates: "Coordinates",
  interpretation: "Stories", pricing: "Ticket pricing",
  routeRelationship: "Route connections", routeTravelTime: "Walking times",
};
const limitations: Record<JourneyReportLimitation, string> = {
  CURRENT_SELECTION_NOT_GLOBAL_OPTIMUM: "This is one generated journey, not a comparison of every possible itinerary.",
  MODELED_TIMING_NOT_FULLY_VERIFIED: "Some visit durations or walking times are prototype or estimated planning values.",
  OPERATING_INFORMATION_NOT_FULLY_VERIFIED: "Opening information is not fully verified for every stop.",
  COORDINATES_NOT_FULLY_VERIFIED: "Some location coordinates are not fully verified.",
  INTERPRETATION_NOT_FULLY_VERIFIED: "Some story information is not fully verified.",
  COSTS_UNCONFIRMED: "Some journey costs are not yet confirmed.",
  TICKET_COST_COVERAGE_ONLY: "Cost coverage includes destination entry and selected stop tickets only; other trip expenses are not assessed.",
  EXCLUSION_DETAILS_NOT_RETAINED: "Detailed evidence for alternative stop decisions is not retained.",
  ROUTE_GEOMETRY_NOT_ASSESSED: "Route shape confidence has not been assessed for this report.",
  ROUTE_GEOMETRY_NOT_FULLY_VERIFIED: "Some displayed route shapes are not fully verified.",
  SUPPLEMENTAL_METADATA_MISSING: "Some supporting names or source information is unavailable.",
};
const exclusions: Record<ExclusionReason, string> = {
  "missing-visit-duration": "a usable visit duration was unavailable",
  "closed-on-visit-date": "the recorded opening information excluded this visit date",
  "no-matching-interest": "it did not match the selected interests",
  "insufficient-remaining-time": "it did not fit the time remaining during this planning attempt",
  "outside-operating-hours": "it did not fit the recorded opening window during this planning attempt",
  "no-usable-route": "a usable connection was unavailable during this planning attempt",
  "exceeds-verified-budget": "verified costs exceeded the budget during this planning attempt",
};

function Source({ provenance }: { provenance: Provenance | null }) {
  if (!provenance || provenance.confidence !== "verified") return null;
  // Only use existing HTTP(S) source URLs; never turn arbitrary metadata into a link.
  const url = provenance.sourceUrl;
  const safe = url && /^https?:\/\//i.test(url);
  return <span className="block break-words text-xs text-muted-foreground">
    Source: {safe ? <a className="underline underline-offset-4" href={url} target="_blank" rel="noopener noreferrer">{provenance.sourceName}</a> : provenance.sourceName}{provenance.retrievedOn ? " · Checked " + provenance.retrievedOn : null}
  </span>;
}
function Fact({ label, value }: { label: string; value: string | number }) {
  return <div className="min-w-0"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-lg font-semibold">{value}</dd></div>;
}
const confidenceLabels: Record<DataConfidence, string> = { verified: "officially verified", estimated: "planning estimate", demo: "prototype planning assumption", unknown: "not yet confirmed" };
function Confidence({ counts }: { counts: ConfidenceCounts }) {
  return <span className="text-sm">{Object.entries(counts).filter(([, count]) => count > 0).map(([confidence, count]) => `${count} ${confidenceLabels[confidence as DataConfidence]}`).join(" · ") || "No recorded facts"}</span>;
}
function confidenceNote(confidence: DataConfidence): string {
  return confidence === "verified" ? "verified information" : confidence === "unknown" ? "not yet confirmed" : "planning estimate";
}
/** Summarize existing report evidence without changing its confidence or planning data. */
function ConfidenceSummary({ report }: { report: JourneyReport }) {
  const fields = report.confidence.dataQuality.byField;
  const unconfirmed = (counts: ConfidenceCounts) => counts.demo + counts.estimated + counts.unknown > 0;
  return <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
    <li>{fields.siteHours.verified > 0 && !unconfirmed(fields.siteHours) ? "Access is planned using verified Petra operating information." : "Site operating information still needs confirmation before your visit."}</li>
    <li>{fields.routeRelationship.verified > 0 ? "Route structure uses official Petra trail information where available." : "Route connections include planning assumptions and require confirmation on site."}</li>
    <li>{unconfirmed(fields.routeTravelTime) || unconfirmed(fields.visitDuration) ? "Walking times and suggested stop durations are planning estimates and may vary on site." : "Walking times and suggested stop durations use the recorded planning information."}</li>
    <li>Some details may still require confirmation during your visit.</li>
  </ul>;
}
/** Presentation groups retain every recorded field-level count, including unresolved facts. */
function ConfidenceDetails({ report }: { report: JourneyReport }) {
  const groups: { label: string; states: DataConfidence[] }[] = [
    { label: "Officially verified information", states: ["verified"] },
    { label: "Planning estimates", states: ["estimated", "demo"] },
    { label: "Items still requiring confirmation", states: ["unknown"] },
  ];
  return <>{groups.map(group => {
    const fields = Object.entries(report.confidence.dataQuality.byField).filter(([, counts]) => group.states.some(state => counts[state] > 0));
    if (fields.length === 0) return null;
    return <div key={group.label} className="mt-5">
      <h4 className="font-semibold">{group.label}</h4>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {fields.map(([field, counts]) => <div key={field} className="min-w-0"><dt className="text-sm font-medium">{fieldLabels[field as DataQualityField]}</dt><dd><Confidence counts={{ verified: 0, estimated: 0, demo: 0, unknown: 0, ...Object.fromEntries(group.states.map(state => [state, counts[state]])) }} /></dd></div>)}
      </dl>
    </div>;
  })}</>;
}
function itemName(item: ReportCostItem, destination: string) {
  return item.category === "destination-entry" ? `${destination} admission` : item.name ?? "Stop ticket";
}

export function JourneyReportView({ report }: { report: JourneyReport }) {
  const { summary, cost } = report;
  const destination = getDestination(report.destination)?.name ?? "Destination";
  return <section aria-labelledby="journey-report-title" className="flex min-w-0 flex-col gap-5">
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Journey report</p>
      <h2 id="journey-report-title" className="mt-2 font-heading text-3xl font-semibold">Why this journey?</h2>
      <p className="mt-3 text-muted-foreground">Built around your {interests(summary.selectedInterests)} interests and your available visit window. ATHAR arranged these stops into a journey that passed the current planning checks.</p>
    </div>
    <JourneyEntryAccess entry={report.entry} />
    <div className={card}>
      <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        <Fact label="Stops selected" value={summary.stopCount} />
        <Fact label="Planned time" value={formatMinutes(summary.plannedMinutes)} />
        <Fact label="Available time" value={formatMinutes(summary.availableMinutes)} />
        <Fact label="Time remaining" value={formatMinutes(summary.unusedMinutes)} />
      </dl>
      <details className="mt-6 border-t border-border pt-5">
        <summary className={disclosure}>Why each stop?</summary>
        <ol className="mt-5 flex flex-col gap-5">
          {report.selection.stops.map(stop => <li key={stop.poiId} className="min-w-0 border-b border-border pb-5 last:border-0 last:pb-0">
            <h3 className="font-semibold">{stop.order}. {stop.name ?? "Selected stop"}</h3>
            <p className="mt-1 text-sm">Matches: {interests(stop.relevance.matchedInterests) || "No recorded interest match"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{formatClock(stop.schedule.visitStartTime)}–{formatClock(stop.schedule.departureTime)} · {formatMinutes(stop.schedule.visitMinutes)} visit · {confidenceNote(stop.confidence.visitDuration.confidence)}</p>
            <p className="mt-2 text-sm">Feasibility: Fits the generated visit schedule. {stop.feasibility.route.code === "MISSING_RECORDED_PATH" ? "Route information is missing." : "Connected by the recorded route."}</p>
            <p className="mt-1 text-sm text-muted-foreground">{formatOperatingAccess(stop.feasibility.operating)}</p>
            <Source provenance={stop.confidence.accessEvidence} />
            <Source provenance={stop.confidence.monumentEvidence} />
            {stop.confidence.operatingSources.map(source => <Source key={source.kind} provenance={source.provenance} />)}
          </li>)}
        </ol>
      </details>
    </div>
    <section aria-labelledby="journey-cost-title" className={card}>
      <h3 id="journey-cost-title" className="font-heading text-2xl font-semibold">Journey cost</h3>
      <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Fact label="Planned verified costs" value={cost.hasVerifiedPriceRecords ? formatBudget(cost.verifiedTotalJOD) : "Not yet confirmed"} />
        <Fact label="Budget" value={formatBudget(cost.budgetJOD)} />
        <Fact label="Available after planned verified costs" value={formatBudget(cost.remainingAfterVerifiedCostsJOD)} />
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">{cost.totalJourneyCost.status === "unconfirmed" ? "Some planned ticket costs are not yet confirmed. The amount available accounts only for verified charges." : "The planned ticket costs shown here are verified."} This is not a full-trip total.</p>
      <p className="mt-3 text-sm text-muted-foreground">Optional services and personal expenses are not included in this plan.</p>
      <p className="mt-3 text-sm">Pricing category: {cost.eligibility.label ?? "More visitor information needed"}</p>
      <ul className="mt-4 flex flex-col gap-3">
        {cost.verifiedItems.map((item, index) => <li key={index} className="text-sm">
          <span className="font-medium">{itemName(item, destination)}</span> · {formatBudget(item.amountJOD)} · {item.category === "destination-entry" ? "Verified official price" : "Verified planned charge"}
          <Source provenance={item.provenance} />
        </li>)}
      </ul>
      {cost.unconfirmedItems.length > 0 ? <details className="mt-5 border-t border-border pt-4">
        <summary className={disclosure}>Charges needing confirmation</summary>
        <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
          {cost.unconfirmedItems.map((item, index) => <li key={index}>{itemName(item, destination)} — {item.status === "unconfirmed-known" ? formatBudget(item.amountJOD) + " (planning estimate; not verified)" : "Price not yet confirmed"}</li>)}
        </ul>
      </details> : null}
    </section>
    <section aria-labelledby="report-confidence-title" className={card}>
      <h3 id="report-confidence-title" className="font-heading text-2xl font-semibold">Planning information</h3>
      <p className="mt-3 text-sm text-muted-foreground">ATHAR uses verified Petra information where available and clearly identifies planning estimates.</p>
      <ConfidenceSummary report={report} />
      <details className="mt-5 border-t border-border pt-4">
        <summary className={disclosure}>View sources &amp; planning details</summary>
        <ConfidenceDetails report={report} />
        {report.selection.stops.filter(stop => stop.feasibility.operating.status === "within-operating-window" && stop.feasibility.operating.basis === "site-only").map(stop => <p key={stop.poiId} className="mt-3 text-sm text-muted-foreground">{stop.name ?? "This stop"}: independent access details are not yet confirmed; the schedule is constrained by Petra’s site window.</p>)}
        <h4 className="mt-5 font-semibold">Sources &amp; verification</h4>
        <ul className="mt-5 space-y-3 text-sm">{report.selection.stops.map(stop => <li key={stop.poiId}>
          <span className="font-medium">{stop.name}</span> — map position: {confidenceNote(stop.confidence.coordinates.confidence)}
          <Source provenance={stop.confidence.coordinates.provenance} />
          <Source provenance={stop.confidence.accessEvidence} />
          <Source provenance={stop.confidence.monumentEvidence} />
          {stop.confidence.operatingSources.map(source => <Source key={source.kind} provenance={source.provenance} />)}
          {stop.confidence.connections.filter(connection => connection.relationship.confidence === "verified").map(connection => <Source key={connection.connectionId} provenance={connection.relationship.provenance} />)}
        </li>)}</ul>
        <ul className="mt-5 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{report.limitations.map(code => <li key={code}>{limitations[code]}</li>)}</ul>
      </details>
    </section>
    {report.selection.excludedAlternatives.length > 0 ? <details className={card}>
      <summary className={disclosure}>Other stops considered</summary>
      <p className="mt-4 text-sm text-muted-foreground">These decisions describe this generated journey, not every possible itinerary.</p>
      <ul className="mt-3 space-y-3 text-sm">{report.selection.excludedAlternatives.map((stop, index) => <li key={index}><span className="font-medium">{stop.name ?? "Another stop"}</span> — Not included in this generated journey because {exclusions[stop.observedReason]}.</li>)}</ul>
    </details> : null}
  </section>;
}
