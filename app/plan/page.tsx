import type { Metadata } from "next";
import { JourneyPlannerForm } from "@/components/journey/journey-planner-form";
import { PlanPageIntro } from "@/components/journey/plan-page-intro";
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
        <PlanPageIntro />
        <JourneyPlannerForm initial={initial} />
      </div>
    </div>
  );
}
