import { InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function DevelopmentNotice({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-md border border-ochre/40 bg-ochre/10 p-4 text-sm",
        className,
      )}
    >
      <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="flex flex-col gap-1">
        <p className="font-medium text-foreground">{title}</p>
        <div className="leading-relaxed text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
