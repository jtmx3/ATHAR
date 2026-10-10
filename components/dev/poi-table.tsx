import { ConfidenceBadge } from "@/components/dev/confidence-badge";
import type { HeritagePOI, SourcedValue } from "@/lib/journey/types";

function Field<T>({
  field,
  render,
}: {
  field: SourcedValue<T>;
  render: (value: T) => React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-1">
      <ConfidenceBadge confidence={field.provenance.confidence} />
      {field.value !== null && (
        <span className="font-mono text-xs text-foreground">{render(field.value)}</span>
      )}
    </div>
  );
}

export function POITable({ pois }: { pois: HeritagePOI[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-[960px] text-left text-sm">
        <thead className="bg-muted/60 text-xs tracking-wider text-muted-foreground uppercase">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">POI</th>
            <th scope="col" className="px-3 py-2 font-medium">Category</th>
            <th scope="col" className="px-3 py-2 font-medium">Interests</th>
            <th scope="col" className="px-3 py-2 font-medium">Coordinates</th>
            <th scope="col" className="px-3 py-2 font-medium">Duration</th>
            <th scope="col" className="px-3 py-2 font-medium">Availability</th>
            <th scope="col" className="px-3 py-2 font-medium">Pricing</th>
            <th scope="col" className="px-3 py-2 font-medium">Interpretation</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {pois.map((poi) => (
            <tr key={poi.id} className="align-top">
              <td className="px-3 py-3">
                <div className="font-medium text-foreground">{poi.name}</div>
                <div className="font-mono text-xs text-muted-foreground">{poi.id}</div>
              </td>
              <td className="px-3 py-3 text-muted-foreground">{poi.category}</td>
              <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                {poi.interestTags.join(", ")}
              </td>
              <td className="px-3 py-3">
                <Field
                  field={poi.coordinates}
                  render={(c) => `${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}`}
                />
              </td>
              <td className="px-3 py-3">
                <Field field={poi.visitDuration} render={(d) => `${d.recommendedMinutes} min`} />
              </td>
              <td className="px-3 py-3">
                <Field
                  field={poi.availability}
                  render={(s) =>
                    `${s.timezone} · ${s.windows.length} window${s.windows.length === 1 ? "" : "s"}`
                  }
                />
              </td>
              <td className="px-3 py-3">
                <Field
                  field={poi.pricing}
                  render={(p) =>
                    p.model === "separate-ticket" ? "separate ticket (via pricing rules)" : "included"
                  }
                />
              </td>
              <td className="px-3 py-3">
                <Field field={poi.interpretation} render={(i) => i.title} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
