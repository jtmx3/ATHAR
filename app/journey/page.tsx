import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageIntro } from "@/components/layout/page-intro";
import { JourneyEmptyState } from "@/components/journey/journey-empty-state";
import { JourneyPreferencesSummary } from "@/components/journey/journey-preferences-summary";
import type { POINameLookup } from "@/components/journey/result/format";
import { JourneyResultView } from "@/components/journey/result/journey-result-view";
import {
  getSpatialDataset,
} from "@/lib/journey/data-access";
import { buildInterpretationLookup } from "@/lib/journey/interpretation";
import { buildJourneySpatialView } from "@/lib/journey/spatial/journey-spatial-view";
import { buildJourneyReport } from "@/lib/journey/report/build-journey-report";
import { generateJourneyFromDataset, loadJourneyDataset } from "@/lib/journey/engine/generate-journey";
import {
  hasAnyPreferenceParam,
  searchParamsToRawPreferences,
  toISODate,
  validatePreferences,
} from "@/lib/journey-preferences";

export const metadata: Metadata = {
  title: "Your Journey",
  description: "Your personalized ATHAR heritage journey.",
  robots: { index: false },
};

/**
 * The planner rejects past dates using the visitor's local day. The server may be
 * in a different timezone, so allow one day of leeway to avoid false rejections.
 */
function earliestAcceptedDate(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return toISODate(date);
}

export default async function JourneyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const result = hasAnyPreferenceParam(params)
    ? validatePreferences(searchParamsToRawPreferences(params), {
        today: earliestAcceptedDate(),
      })
    : null;

  const dataset = result?.ok ? await loadJourneyDataset(result.preferences.destination) : null;
  const journey = result?.ok && dataset ? generateJourneyFromDataset(result.preferences, dataset) : null;
  const pois = dataset?.pois ?? [];
  const names: POINameLookup = Object.fromEntries(pois.map((poi) => [poi.id, poi.name]));
  const spatialView =
    result?.ok && journey?.status === "success"
      ? buildJourneySpatialView(journey, await getSpatialDataset(result.preferences.destination))
      : null;
  const interpretations =
    journey?.status === "success"
      ? buildInterpretationLookup(pois, journey.stops.map((stop) => stop.poiId))
      : {};

  if (result?.ok && journey) {
    return (
      <div className="athar-journey">
        <JourneyResultView
          result={journey}
          preferences={result.preferences}
          names={names}
          spatialView={spatialView}
          interpretations={interpretations}
          report={dataset ? buildJourneyReport(journey, dataset, spatialView) : null}
        />
      </div>
    );
  }

  return (
    <>
      <PageIntro
        eyebrow="Your Journey"
        title="Your personalized journey"
        description="A route through the sites that match your interests, timed to fit your visit."
      />
      <section className="py-16 sm:py-20">
        <Container>
          {result === null ? (
            <JourneyEmptyState variant="missing" />
          ) : result.ok ? (
            <div className="athar-journey">
              <JourneyPreferencesSummary preferences={result.preferences} />
            </div>
          ) : (
            <JourneyEmptyState
              variant="invalid"
              issues={Object.values(result.errors)}
            />
          )}
        </Container>
      </section>
    </>
  );
}
