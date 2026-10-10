import type { CostFeasibility } from "./types";

export type CostMessaging = {
  title: string;
  body: string;
  /** Line for the data-confidence banner; null when the cost state needs no caveat. */
  notice: string | null;
};

const NEVER_FREE = "Unknown prices are never counted as free.";

export const AMBIGUOUS_ELIGIBILITY_MESSAGE =
  "More than one official Petra pricing category may apply to your visit. ATHAR cannot verify a single entry price from the currently sourced rules.";

/**
 * True when at least one VERIFIED price amount exists. Verified "included in the
 * destination ticket" coverage lines carry no price of their own, so they do not count.
 */
export function hasVerifiedPricing(cost: CostFeasibility): boolean {
  return cost.lines.some(
    (line) =>
      line.status === "known" &&
      line.confidence === "verified" &&
      !("reason" in line && line.reason === "included-in-destination-ticket"),
  );
}

export function describeCostFeasibility(
  cost: CostFeasibility,
  formatJOD: (amount: number) => string,
): CostMessaging {
  switch (cost.status) {
    case "verified-within-budget":
      return {
        title: "Within your budget",
        body: `Verified ticket costs total ${formatJOD(cost.totalJOD ?? 0)}.`,
        notice: null,
      };
    case "verified-over-budget":
      return {
        title: "Exceeds your budget",
        body: `Verified ticket costs of ${formatJOD(cost.verifiedSubtotalJOD)} exceed your budget.`,
        notice: null,
      };
    case "insufficient-information":
      if (cost.eligibility.status === "ambiguous") {
        return {
          title: "Entry price category unclear",
          body: `${AMBIGUOUS_ELIGIBILITY_MESSAGE} No total cost is shown.`,
          notice: AMBIGUOUS_ELIGIBILITY_MESSAGE,
        };
      }
      return {
        title: "More visitor information needed",
        body: "Additional visitor information is required to determine which official ticket price applies to you, so no total cost is shown.",
        notice:
          "Additional visitor information is required to determine the applicable official ticket price.",
      };
    case "unverified":
      if (hasVerifiedPricing(cost)) {
        return {
          title: "Total cost not yet confirmed",
          body: `Some pricing information is verified (${formatJOD(cost.verifiedSubtotalJOD)} so far), but the total journey cost cannot yet be confirmed. ${NEVER_FREE}`,
          notice:
            "Some pricing information is verified, but the total journey cost cannot yet be confirmed.",
        };
      }
      return {
        title: "Pricing not yet verified",
        body: `Pricing information has not yet been fully verified, so the total journey cost cannot be confirmed. ${NEVER_FREE}`,
        notice: "Pricing information has not yet been fully verified.",
      };
  }
}
