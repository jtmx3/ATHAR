import Link from "next/link";
import { ArrowRightIcon, PencilIcon } from "lucide-react";
import { preferencesToSearchParams } from "@/lib/journey-preferences";
import { presentJourneyFailure } from "@/lib/journey/engine/failure-presentation";
import type { JourneyResult } from "@/lib/journey/engine/types";

export function JourneyFailureState({ result }: { result: Extract<JourneyResult, { failure: object }> }) {
  const { primary, additional, actions } = presentJourneyFailure(result.failure);
  const editHref = `/plan?${preferencesToSearchParams(result.requestedPreferences)}`;
  return (
    <section aria-labelledby="journey-failure-heading" className="jr-failure">
      <div className="jr-failure-main">
        <div className="jr-failure-copy">
          <p className="jr-eyebrow">JOURNEY NEEDS ADJUSTMENT</p>
          <h2 id="journey-failure-heading">{primary.heading}</h2>
          <p className="jr-failure-explanation">{primary.explanation}</p>
          {primary.evidence.length ? (
            <dl className="jr-failure-evidence">
              {primary.evidence.map((item, index) => <div key={`${item.label}-${index}`}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
            </dl>
          ) : null}
        </div>
        <div className="jr-failure-motif" aria-hidden="true">
          <small>A journey, still to be shaped</small>
          <svg viewBox="0 0 420 130" preserveAspectRatio="none"><path d="M8 99 C80 94 92 35 164 42 S239 111 304 75 S355 19 412 28" /><circle cx="8" cy="99" r="5" /><circle cx="164" cy="42" r="5" /></svg>
          <p>Decorative linework · not a map, route or cause</p>
        </div>
      </div>
      {additional.length ? (
        <div className="jr-failure-block">
          <h3>Other constraints ATHAR encountered</h3>
          <ul>
            {additional.map((reason) => <li key={reason.heading}>{reason.heading} {reason.evidence.map((item) => `${item.label}: ${item.value}`).join(". ")}</li>)}
          </ul>
        </div>
      ) : null}
      {actions.length ? (
        <div className="jr-failure-block">
          <h3>What you can try</h3>
          <ol className="jr-failure-actions">
            {actions.map((action, index) => <li key={action}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{action}</li>)}
          </ol>
          <p className="jr-muted">Suggestions may help; they are not guaranteed fixes.</p>
        </div>
      ) : null}
      <div className="jr-failure-edit">
        <div>
          <h3>Edit preferences</h3>
          <p>Your current preferences, including visitor and pricing answers, are carried back to the planner.</p>
        </div>
        <Link href={editHref} className="jr-edit-link jr-edit-link--primary">
          <PencilIcon aria-hidden="true" />Edit Preferences<ArrowRightIcon aria-hidden="true" />
        </Link>
      </div>
      {result.failure.scope === "current-engine-attempt" ? (
        <p className="jr-failure-scope">This explains the current planning attempt only. It does not mean no Petra journey is possible.</p>
      ) : null}
    </section>
  );
}
