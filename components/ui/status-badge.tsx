"use client";

import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n/locale-context";
import { t, type UIStringKey } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";
import type { DestinationStatus } from "@/types/destination";

const statusConfig: Record<
  DestinationStatus,
  { labelKey: UIStringKey; className: string }
> = {
  pilot: {
    labelKey: "statusPilot",
    className: "border-primary/30 bg-primary/10 text-primary",
  },
  "coming-soon": {
    labelKey: "statusComingSoon",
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
  const { locale } = useLocale();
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
      {t(locale, config.labelKey)}
    </Badge>
  );
}
