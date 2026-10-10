import type { HeritagePOI, KnownConfidence, POIId } from "./types";

/**
 * Serializable view of a POI's stored interpretation. UNKNOWN stays UNKNOWN:
 * no text is ever generated to fill the gap.
 */
export type StopInterpretation =
  | {
      status: "known";
      title: string;
      text: string;
      language: string;
      confidence: KnownConfidence;
      sourceName: string;
      sourceUrl?: string;
      retrievedOn?: string;
    }
  | { status: "unknown" };

export const UNKNOWN_INTERPRETATION_MESSAGE =
  "Verified interpretation for this stop has not yet been added.";

export function toStopInterpretation(poi: HeritagePOI | undefined): StopInterpretation {
  const field = poi?.interpretation;
  if (!field || field.value === null) {
    return { status: "unknown" };
  }
  const { title, text, language } = field.value;
  if (!title.trim() || !text.trim()) return { status: "unknown" };
  return {
    status: "known",
    title,
    text,
    language,
    confidence: field.provenance.confidence,
    sourceName: field.provenance.sourceName,
    sourceUrl: field.provenance.sourceUrl,
    retrievedOn: field.provenance.retrievedOn,
  };
}

export function buildInterpretationLookup(
  pois: HeritagePOI[],
  poiIds: POIId[],
): Record<POIId, StopInterpretation> {
  const byId = new Map(pois.map((poi) => [poi.id, poi]));
  return Object.fromEntries(poiIds.map((id) => [id, toStopInterpretation(byId.get(id))]));
}
