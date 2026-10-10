import { CompassIcon } from "lucide-react";
import { confidenceCategories } from "@/components/home/home-preview";

export function ConfidenceSources() {
  return (
    <section aria-labelledby="confidence-heading" className="home-confidence">
      <CompassIcon className="home-confidence-mark" strokeWidth={1.15} aria-hidden="true" />
      <div className="home-confidence-main">
        <p className="home-kicker">THE JOURNEY SHOULD EARN YOUR TRUST</p>
        <h2 id="confidence-heading">Confidence &amp; sources</h2>
        <p>
          ATHAR labels the details of every journey as verified, estimated,
          demo or unknown—so you can see what is sourced and what remains
          uncertain.
        </p>
        <ul className="home-confidence-labels" aria-label="Confidence labels">
          {confidenceCategories.map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
      </div>
      <div className="home-confidence-note">
        <p className="home-confidence-note-label">JOURNEY REPORT</p>
        <p>
          Each journey comes with a Journey Report that lists the sources
          behind its details, and ATHAR explains why when a journey cannot be
          built.
        </p>
      </div>
    </section>
  );
}
