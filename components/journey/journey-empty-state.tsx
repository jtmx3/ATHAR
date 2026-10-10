import Link from "next/link";
import { RouteIcon, TriangleAlertIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type JourneyEmptyStateProps =
  | { variant: "missing" }
  | { variant: "invalid"; issues: string[] };

export function JourneyEmptyState(props: JourneyEmptyStateProps) {
  const isInvalid = props.variant === "invalid";
  const Icon = isInvalid ? TriangleAlertIcon : RouteIcon;

  return (
    <div className="flex flex-col items-center gap-6 rounded-md border border-dashed border-border px-6 py-16 text-center sm:py-24">
      <span className="flex size-14 items-center justify-center rounded-full border border-primary/25 bg-primary/5 text-primary">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex max-w-md flex-col gap-3">
        <h2 className="font-heading text-3xl font-semibold">
          {isInvalid ? "Your preferences are incomplete" : "No preferences yet"}
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          {isInvalid
            ? "Some of the visit details we received are missing or invalid. Return to the Journey Planner to review them."
            : "Start in the Journey Planner and tell ATHAR about your visit."}
        </p>
      </div>
      {isInvalid && props.issues.length > 0 ? (
        <ul className="flex max-w-md flex-col gap-2 text-left text-sm text-muted-foreground">
          {props.issues.map((issue) => (
            <li key={issue} className="flex gap-2">
              <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive" />
              {issue}
            </li>
          ))}
        </ul>
      ) : null}
      <Link href="/plan" className={cn(buttonVariants({ size: "lg" }))}>
        Go to the Journey Planner
      </Link>
    </div>
  );
}
