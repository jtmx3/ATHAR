import { ConfidenceBadge } from "@/components/dev/confidence-badge";
import type { HeritagePOI, POIConnection } from "@/lib/journey/types";

export function ConnectionTable({
  connections,
  pois,
}: {
  connections: POIConnection[];
  pois: HeritagePOI[];
}) {
  const nameOf = (id: string) => pois.find((poi) => poi.id === id)?.name ?? id;

  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-muted/60 text-xs tracking-wider text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">From</th>
            <th scope="col" className="px-3 py-2 font-medium">To</th>
            <th scope="col" className="px-3 py-2 font-medium">Mode</th>
            <th scope="col" className="px-3 py-2 font-medium">Travel time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {connections.map((connection) => (
            <tr key={connection.id}>
              <td className="px-3 py-2">{nameOf(connection.fromPOIId)}</td>
              <td className="px-3 py-2">
                {connection.bidirectional ? "\u2194 " : "\u2192 "}
                {nameOf(connection.toPOIId)}
              </td>
              <td className="px-3 py-2 text-muted-foreground">{connection.mode}</td>
              <td className="px-3 py-2">
                <div className="flex items-center gap-2">
                  <ConfidenceBadge confidence={connection.travelMinutes.provenance.confidence} />
                  {connection.travelMinutes.value !== null && (
                    <span className="font-mono text-xs">{connection.travelMinutes.value} min</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
