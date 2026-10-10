import type { JourneyResult } from "@/lib/journey/engine/types";
import { formatClock, formatMinutes } from "./format";

export function JourneyTotals({ result }: { result: JourneyResult }) {
  const items = [
    { label: "Available time", value: formatMinutes(result.availableMinutes) },
    {
      label: "Schedule",
      value: result.endTime ? `${result.startTime} – ${formatClock(result.endTime)}` : result.startTime,
    },
    { label: "Visit time", value: formatMinutes(result.totalVisitMinutes) },
    {
      label: result.totalWaitMinutes > 0 ? "Travel + waiting" : "Travel time",
      value:
        result.totalWaitMinutes > 0
          ? `${formatMinutes(result.totalTravelMinutes)} + ${formatMinutes(result.totalWaitMinutes)}`
          : formatMinutes(result.totalTravelMinutes),
    },
  ];
  const usedPercent = Math.min(
    100,
    Math.round((result.totalJourneyMinutes / result.availableMinutes) * 100),
  );

  return (
    <section aria-labelledby="journey-totals-heading" className="flex flex-col gap-4">
      <h3 id="journey-totals-heading" className="sr-only">
        Journey time
      </h3>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1.5 bg-background p-5">
            <dt className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {item.label}
            </dt>
            <dd className="font-heading text-xl font-semibold text-foreground">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <div
          className="h-2 overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`${usedPercent}% of available time planned`}
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${usedPercent}%` }} />
        </div>
        <p className="text-sm text-muted-foreground">
          {usedPercent}% of your available time is planned ({formatMinutes(result.totalJourneyMinutes)}), including walking
          {result.totalWaitMinutes > 0 ? " and waiting for opening" : ""}.
        </p>
        <p className="text-sm text-muted-foreground">
          {result.operational.status === "verified"
            ? "Every stop was checked against verified operating hours."
            : result.operational.verifiedStopCount === 0
              ? "Operating hours are not verified for these stops; they are not confirmed open at these times."
              : `${result.operational.unverifiedStopIds.length} of ${result.stops.length} stops do not have verified operating hours for this date.`}
        </p>
      </div>
    </section>
  );
}
