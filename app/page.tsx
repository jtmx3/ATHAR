import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { JourneyStory } from "@/components/home/journey-story";
import { JourneyViews } from "@/components/home/journey-views";
import { ConfidenceSources } from "@/components/home/confidence-sources";
import { Distinction } from "@/components/home/distinction";
import { homeFontRules } from "@/components/home/home-fonts";
import "@/components/home/home.css";

export default function HomePage() {
  return (
    <div className="athar-home" data-home-c2="">
      <style href="athar-home-fonts" precedence="default">
        {homeFontRules}
      </style>
      <Hero />
      <HowItWorks />
      <JourneyStory />
      <JourneyViews />
      <ConfidenceSources />
      <Distinction />
    </div>
  );
}
