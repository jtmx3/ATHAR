import { Badge } from "@/components/ui/badge";
import type { DataConfidence } from "@/lib/journey/types";
import { cn } from "@/lib/utils";

const confidenceStyles: Record<DataConfidence, string> = {
  verified: "border-emerald-600/40 bg-emerald-600/10 text-emerald-800",
  estimated: "border-sky-600/40 bg-sky-600/10 text-sky-800",
  demo: "border-amber-600/40 bg-amber-500/15 text-amber-900",
  unknown: "border-border bg-muted text-muted-foreground",
};

export function ConfidenceBadge({ confidence }: { confidence: DataConfidence }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "h-5 rounded-sm px-1.5 font-mono text-[0.65rem] tracking-wider uppercase",
        confidenceStyles[confidence],
      )}
    >
      {confidence}
    </Badge>
  );
}
