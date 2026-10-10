import { ExternalLinkIcon, WalletIcon } from "lucide-react";
import { formatBudget } from "@/lib/journey-preferences";
import { describeCostFeasibility } from "@/lib/journey/engine/cost-messaging";
import type { CostFeasibility } from "@/lib/journey/engine/types";
import type { PriceSource } from "@/lib/journey/pricing";

export function JourneyCostFeasibility({
  cost,
  sources = [],
}: {
  cost: CostFeasibility;
  sources?: PriceSource[];
}) {
  const { title, body } = describeCostFeasibility(cost, formatBudget);
  return (
    <section
      aria-labelledby="journey-cost-heading"
      className="flex gap-4 rounded-md border border-border bg-card p-5"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/5 text-primary">
        <WalletIcon aria-hidden="true" className="size-5" />
      </span>
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Cost feasibility
        </p>
        <h3 id="journey-cost-heading" className="font-heading text-xl font-semibold">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {body} Your budget: {formatBudget(cost.budgetJOD)}.
        </p>
        {sources.length > 0 ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm">
            {sources.map((source) => (
              <li key={source.sourceUrl}>
                <a
                  href={source.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                >
                  Official source: {source.sourceName}
                  <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
