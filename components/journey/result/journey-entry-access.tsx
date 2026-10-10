import type { JourneySpatialView } from "@/lib/journey/spatial/journey-spatial-view";

/** Unnumbered entry/access: transit never becomes a selected visit. */
export function JourneyEntryAccess({ entry }: { entry: JourneySpatialView["entry"] }) {
  if (!entry?.point || !entry.access) return null;
  const { point, access } = entry;
  return <div className="rounded-md border border-border bg-card p-4 text-sm" aria-label="Journey entry and access">
    <p className="font-semibold">Start: {point.label} · {entry.startTime}</p>
    {entry.waitMinutes > 0 ? <p>Wait {entry.waitMinutes} min at entry for opening.</p> : null}
    <p className="mt-2">Access to first stop: {access.transitPath.map(vertex => vertex.label ?? "Unresolved location").join(" → ")}</p>
    <p className="mt-2">{access.travelMinutes} min access travel · {access.travelTimeConfidence} walking time. Passed-through locations are transit, with no added visit time or admission charge.</p>
    <p className="mt-2 text-muted-foreground">Entry and walking travel are included in your planned time. The journey ends at the final visit; return travel is not included.</p>
    <details className="mt-2"><summary>Access sources and planning assumptions</summary>
      <ul className="mt-2 space-y-2">{access.segments.map(segment => <li key={segment.id}>
        {segment.travelMinutes.value} min · {segment.travelMinutes.provenance.confidence} duration · {segment.relationship.provenance.confidence} route relationship
        {segment.relationship.provenance.sourceUrl ? <> · <a className="underline" href={segment.relationship.provenance.sourceUrl} target="_blank" rel="noreferrer">Route source</a></> : null}
        {segment.derivation ? <p>Approximately {segment.derivation.distanceMetres.value} m / {segment.derivation.walkingSpeedMetresPerSecond} m/s = {segment.derivation.unroundedMinutes.toFixed(2)} min, rounded up to {segment.travelMinutes.value} min. {segment.derivation.limitation} <a className="underline" href={segment.derivation.methodologicalSourceUrl} target="_blank" rel="noreferrer">Walking-speed planning reference</a></p> : null}
      </li>)}</ul>
    </details>
  </div>;
}
