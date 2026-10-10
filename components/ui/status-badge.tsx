import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DestinationStatus } from "@/types/destination";

const statusConfig: Record<
  DestinationStatus,
  { label: string; className: string }
> = {
  pilot: {
    label: "MVP Pilot",
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  "coming-soon": {
    label: "Coming Soon",
    className: "border-border bg-muted text-muted-foreground",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: DestinationStatus;
  className?: string;
}) {
  const config = statusConfig[status];
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 rounded-sm px-2.5 text-[0.7rem] tracking-[0.14em] uppercase",
        config.className,
        className,
      )}
    >
      {config.label}
    </Badge>
  );
}
