import type { Metadata } from "next";
import { ConfidenceBadge } from "@/components/dev/confidence-badge";
import { ConnectionTable } from "@/components/dev/connection-table";
import { POITable } from "@/components/dev/poi-table";
import { ConnectionSpatialTable, POICoordinateTable } from "@/components/dev/spatial-table";
import { Container } from "@/components/layout/container";
import {
  getConnectionsByDestination,
  getPOIsByDestination,
  getRouteGeometriesByDestination,
} from "@/lib/journey/data-access";
import { dataConfidenceLevels, type DataConfidence } from "@/lib/journey/types";
import { validateProjectDataset } from "@/lib/journey/validation";

export const metadata: Metadata = {
  title: "Internal: Heritage Data",
  robots: { index: false, follow: false },
};

const DESTINATION_ID = "petra";

function countBy(levels: DataConfidence[]): Record<DataConfidence, number> {
  const counts: Record<DataConfidence, number> = { verified: 0, estimated: 0, demo: 0, unknown: 0 };
  for (const level of levels) counts[level] += 1;
  return counts;
}

function SpatialCounts({ title, counts }: { title: string; counts: Record<DataConfidence, number> }) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-border p-3">
      <dt className="text-muted-foreground">{title}</dt>
      <dd className="flex flex-wrap gap-3">
        {dataConfidenceLevels.map((level) => (
          <span key={level} className="flex items-center gap-1.5">
            <ConfidenceBadge confidence={level} />
            <span className="font-mono">{counts[level]}</span>
          </span>
        ))}
      </dd>
    </div>
  );
}

export default async function DevDataPage() {
  const [pois, connections, routeGeometries] = await Promise.all([
    getPOIsByDestination(DESTINATION_ID),
    getConnectionsByDestination(DESTINATION_ID),
    getRouteGeometriesByDestination(DESTINATION_ID),
  ]);
  const issues = validateProjectDataset();

  const counts: Record<DataConfidence, number> = {
    verified: 0,
    estimated: 0,
    demo: 0,
    unknown: 0,
  };
  for (const poi of pois) {
    for (const field of [
      poi.coordinates,
      poi.visitDuration,
      poi.availability,
      poi.pricing,
      poi.interpretation,
    ]) {
      counts[field.provenance.confidence] += 1;
    }
  }
  for (const connection of connections) {
    counts[connection.travelMinutes.provenance.confidence] += 1;
  }

  return (
    <main>
      <Container className="flex flex-col gap-10 py-12">
        <header className="flex flex-col gap-3">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Internal &middot; Not public
          </p>
          <h1 className="font-serif text-3xl text-foreground">Heritage data inspection</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Petra dataset served by the data-access layer. DEMO values are prototype
            placeholders and UNKNOWN values have not been sourced. Nothing here should
            be presented to visitors as fact.
          </p>
        </header>

        <section aria-labelledby="summary-heading" className="flex flex-col gap-4">
          <h2 id="summary-heading" className="text-lg font-medium">Summary</h2>
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">POIs</dt>
              <dd className="font-mono text-lg">{pois.length}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Connections</dt>
              <dd className="font-mono text-lg">{connections.length}</dd>
            </div>
            {dataConfidenceLevels.map((level) => (
              <div key={level}>
                <dt>
                  <ConfidenceBadge confidence={level} />
                </dt>
                <dd className="font-mono text-lg">{counts[level]}</dd>
              </div>
            ))}
          </dl>
          <div
            role="status"
            className={
              issues.length === 0
                ? "rounded-md border border-emerald-600/30 bg-emerald-600/5 px-4 py-3 text-sm text-emerald-900"
                : "rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            }
          >
            {issues.length === 0 ? (
              "Integrity validation passed: no issues found."
            ) : (
              <>
                <p className="font-medium">{issues.length} integrity issue(s)</p>
                <ul className="mt-2 list-disc pl-5 font-mono text-xs">
                  {issues.map((issue, index) => (
                    <li key={index}>
                      {issue.recordId} &middot; {issue.field}: {issue.message}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="pois-heading" className="flex flex-col gap-4">
          <h2 id="pois-heading" className="text-lg font-medium">Points of interest</h2>
          <POITable pois={pois} />
        </section>

        <section aria-labelledby="connections-heading" className="flex flex-col gap-4">
          <h2 id="connections-heading" className="text-lg font-medium">Route connections</h2>
          <ConnectionTable connections={connections} pois={pois} />
        </section>

        <section aria-labelledby="spatial-heading" className="flex flex-col gap-4">
          <h2 id="spatial-heading" className="text-lg font-medium">Spatial readiness</h2>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <SpatialCounts
              title={`POI coordinates (${pois.length} total)`}
              counts={countBy(pois.map((poi) => poi.coordinates.provenance.confidence))}
            />
            <SpatialCounts
              title={`Connection relationships (${connections.length} total)`}
              counts={countBy(connections.map((c) => c.relationship.provenance.confidence))}
            />
            <SpatialCounts
              title="Route geometries"
              counts={countBy(
                connections.map(
                  (c) =>
                    routeGeometries.find((g) => g.connectionId === c.id)?.provenance.confidence ??
                    "unknown",
                ),
              )}
            />
            <SpatialCounts
              title="Travel times"
              counts={countBy(connections.map((c) => c.travelMinutes.provenance.confidence))}
            />
          </dl>
          <h3 className="text-sm font-medium">Coordinates</h3>
          <POICoordinateTable pois={pois} />
          <h3 className="text-sm font-medium">Connection spatial claims</h3>
          <ConnectionSpatialTable
            connections={connections}
            pois={pois}
            routeGeometries={routeGeometries}
          />
        </section>
      </Container>
    </main>
  );
}
