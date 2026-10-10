import { ConfidenceBadge } from "@/components/dev/confidence-badge";
import type { HeritagePOI, POIConnection, RouteGeometry } from "@/lib/journey/types";

const cell = "px-3 py-2";
const head = "px-3 py-2 font-medium";

export function POICoordinateTable({ pois }: { pois: HeritagePOI[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-muted/60 text-xs tracking-wider text-muted-foreground uppercase">
          <tr>
            <th scope="col" className={head}>POI</th>
            <th scope="col" className={head}>Latitude</th>
            <th scope="col" className={head}>Longitude</th>
            <th scope="col" className={head}>Confidence</th>
            <th scope="col" className={head}>Source</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {pois.map((poi) => (
            <tr key={poi.id}>
              <td className={cell}>{poi.name}</td>
              <td className={`${cell} font-mono text-xs`}>{poi.coordinates.value?.latitude ?? "—"}</td>
              <td className={`${cell} font-mono text-xs`}>{poi.coordinates.value?.longitude ?? "—"}</td>
              <td className={cell}>
                <ConfidenceBadge confidence={poi.coordinates.provenance.confidence} />
              </td>
              <td className={`${cell} text-xs text-muted-foreground`}>
                {poi.coordinates.provenance.sourceName}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ConnectionSpatialTable({
  connections,
  pois,
  routeGeometries,
}: {
  connections: POIConnection[];
  pois: HeritagePOI[];
  routeGeometries: RouteGeometry[];
}) {
  const nameOf = (id: string) => pois.find((poi) => poi.id === id)?.name ?? id;
  const geometryOf = (id: string) => routeGeometries.find((g) => g.connectionId === id);

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-muted/60 text-xs tracking-wider text-muted-foreground uppercase">
          <tr>
            <th scope="col" className={head}>Connection</th>
            <th scope="col" className={head}>Relationship</th>
            <th scope="col" className={head}>Geometry</th>
            <th scope="col" className={head}>Travel time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {connections.map((connection) => {
            const geometry = geometryOf(connection.id);
            return (
              <tr key={connection.id}>
                <td className={cell}>
                  {nameOf(connection.fromPOIId)} {connection.bidirectional ? "\u2194" : "\u2192"}{" "}
                  {nameOf(connection.toPOIId)}
                </td>
                <td className={cell}>
                  <ConfidenceBadge confidence={connection.relationship.provenance.confidence} />
                </td>
                <td className={cell}>
                  <div className="flex items-center gap-2">
                    <ConfidenceBadge confidence={geometry?.provenance.confidence ?? "unknown"} />
                    {geometry && (
                      <span className="font-mono text-xs">{geometry.path.length} pts</span>
                    )}
                  </div>
                </td>
                <td className={cell}>
                  <ConfidenceBadge confidence={connection.travelMinutes.provenance.confidence} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
