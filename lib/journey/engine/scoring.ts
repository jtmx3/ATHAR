import { interestOptions, type InterestId } from "@/types/journey";
import type { PlannablePOI } from "./eligibility";
import type { Exclusion } from "./types";

export const SCORING_RULE =
  "Relevance score = number of the visitor's selected interests present in the POI's interestTags (+1 per match). POIs scoring 0 are never selected.";

export type RankedCandidate = PlannablePOI & {
  score: number;
  /** In the order the visitor selected them. */
  matchedInterests: InterestId[];
};

export function scorePOI(
  interestTags: InterestId[],
  interests: InterestId[],
): { score: number; matchedInterests: InterestId[] } {
  const matchedInterests = interests.filter((interest) => interestTags.includes(interest));
  return { score: matchedInterests.length, matchedInterests };
}

/**
 * Stage: interest relevance scoring.
 * Ranking: score descending, then dataset order ascending (stable, deterministic).
 */
export function rankCandidates(
  candidates: PlannablePOI[],
  interests: InterestId[],
): { ranked: RankedCandidate[]; exclusions: Exclusion[] } {
  const ranked: RankedCandidate[] = [];
  const exclusions: Exclusion[] = [];

  for (const candidate of candidates) {
    const { score, matchedInterests } = scorePOI(candidate.poi.interestTags, interests);
    if (score === 0) {
      exclusions.push({
        poiId: candidate.poi.id,
        reason: "no-matching-interest",
        detail: "None of the selected interests are tagged on this POI.",
      });
      continue;
    }
    ranked.push({ ...candidate, score, matchedInterests });
  }

  ranked.sort((a, b) => b.score - a.score || a.datasetIndex - b.datasetIndex);
  return { ranked, exclusions };
}

export function interestLabel(id: InterestId): string {
  return interestOptions.find((option) => option.value === id)?.label ?? id;
}

function joinLabels(labels: string[]): string {
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

/** Machine-generated from engine facts; no generative text. */
export function buildSelectionReason(
  matchedInterests: InterestId[],
  selectedInterestCount: number,
): string {
  const labels = joinLabels(matchedInterests.map(interestLabel));
  return `Matches ${labels} (${matchedInterests.length} of ${selectedInterestCount} selected interests) and fits within your available time.`;
}
