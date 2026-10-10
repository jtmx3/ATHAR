import type { Metadata } from "next";
import { JourneyPlannerForm } from "@/components/journey/journey-planner-form";
import { homeDisplay, homeSans } from "@/components/home/home-fonts";
import { searchParamsToRawPreferences } from "@/lib/journey-preferences";
import "@/components/journey/planner-a3.css";

export const metadata: Metadata = {
  title: "Plan Your Journey",
  description:
    "Tell ATHAR about your visit: destination, visitor category, date, available time, interests and budget.",
};

const plannerFontVariables = {
  "--plan-display": homeDisplay.style.fontFamily,
  "--plan-sans": homeSans.style.fontFamily,
} as React.CSSProperties;

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initial = searchParamsToRawPreferences(await searchParams);

  return (
    <div className="athar-plan" style={plannerFontVariables}>
      <div className="plan-shell">
        <section className="plan-intro" aria-labelledby="plan-title">
          <div>
            <p className="plan-kicker">Journey planner</p>
            <h1 id="plan-title">
              Begin with the shape
              <br />
              of your <em>day.</em>
            </h1>
          </div>
          <div className="plan-intro-side">
            <p>
              Tell ATHAR about your visit. These preferences will be used to build a
              journey around your time, interests and constraints.
            </p>
            <p className="plan-photo-note">
              <span aria-hidden="true" />
              Planning for Petra, Jordan
            </p>
          </div>
        </section>

        <JourneyPlannerForm initial={initial} />
      </div>
    </div>
  );
}
