import { homeDisplay, homeSans } from "@/components/home/home-fonts";
import "@/components/journey/result/journey-result.css";
import "@/components/journey/three/journey-three.css";

/**
 * Provides the B FINAL journey typography as CSS variables. Kept in the route
 * layout so the page module stays importable in node tests (no next/font or CSS).
 * Styles only apply inside `.athar-journey`, which the page renders.
 */
export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{ display: "contents", "--jr-display": homeDisplay.style.fontFamily, "--jr-sans": homeSans.style.fontFamily } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
