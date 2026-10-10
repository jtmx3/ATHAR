import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Compass, PencilLine } from "lucide-react";
import "./immersive.css";

const adjustmentExamples = [
  { id: "time", title: "Increase available time", copy: "Allow more time for the journey." },
  { id: "start", title: "Adjust start time", copy: "Choose a different start time." },
  { id: "budget", title: "Increase budget", copy: "Review the budget you set." },
  { id: "interests", title: "Change interests", copy: "Broaden or change the places you want to explore." },
];

export function ImmersiveFailure() {
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const toggleAdjustment = (id: string) => {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setMessage("Adjustment selected for this local preview. No journey has been generated.");
  };

  const toggleEdit = () => {
    setEditOpen((open) => !open);
    setMessage("Your preferences are retained in this local preview. Editing here does not submit or generate a journey.");
  };

  return (
    <main className="athar-immersive im-failure">
      <header className="im-header">
        <a href="#failure-top" className="im-brand" aria-label="ATHAR"><span className="im-brand-symbol"><Compass strokeWidth={1.35} /></span><span>ATHAR</span></a>
        <p className="im-header-label">PETRA · JOURNEY ADJUSTMENT</p>
        <span className="im-header-label im-failure-meta">A SUPPORTIVE NEXT STEP</span>
      </header>

      <div className="im-failure-layout" id="failure-top">
        <section className="im-failure-main">
          <div className="im-failure-photo"><img src="/__mockup/images/petra-planner.png" alt="Petra landscape used as a quiet backdrop for a journey adjustment" /><span>YOUR JOURNEY CAN TAKE ANOTHER SHAPE</span></div>
          <div className="im-failure-kicker"><span className="im-failure-seal"><Compass strokeWidth={1.2} /></span><span>ILLUSTRATIVE JOURNEY <i /> PETRA</span></div>
          <p className="im-failure-state-label">JOURNEY NEEDS ADJUSTMENT</p>
          <h1>Let’s find a<br /><em>way forward.</em></h1>
          <p className="im-failure-notice">Design preview · Not engine output · Not navigation</p>
          <p className="im-failure-lede">ATHAR could not shape a journey from the preferences provided. A few thoughtful adjustments may offer a different way in.</p>
          <div className="im-reason-field"><span>ENGINE EXPLANATION</span><p>Engine explanation would appear here</p><small>This is a placeholder, not a specific failure reason.</small></div>
          <div className="im-retained-note"><span className="im-retained-mark"><Check aria-hidden="true" /></span><p><b>Your preferences are retained.</b><br />You can review them before trying again.</p></div>
          <button className="im-primary-button" type="button" onClick={toggleEdit} aria-expanded={editOpen}>{editOpen ? "Close preference preview" : "Edit preferences"} <PencilLine aria-hidden="true" /></button>
          <span className="im-button-caption">Local preview only · nothing is submitted</span>
        </section>

        <aside className="im-adjustments">
          <div className="im-adjust-head"><span className="im-overline">A FEW OPTIONS TO CONSIDER</span><h2>What could<br />you change?</h2><p>These are possible adjustment categories, not guaranteed fixes.</p></div>
          <div className="im-adjust-list">
            {adjustmentExamples.map((item, index) => (
              <button type="button" className={`im-adjustment${selected.includes(item.id) ? " is-selected" : ""}`} onClick={() => toggleAdjustment(item.id)} aria-pressed={selected.includes(item.id)} key={item.id}>
                <span className="im-adjust-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="im-adjust-copy"><b>{item.title}</b><small>{item.copy}</small></span>
                <span className="im-adjust-icon">{selected.includes(item.id) ? <Check aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}</span>
              </button>
            ))}
          </div>
          <p className="im-adjust-status" aria-live="polite">{message}</p>
          {editOpen && (
            <div className="im-edit-preview">
              <div className="im-edit-preview-head"><div><span className="im-overline">PREFERENCE PREVIEW</span><h3>Your visit, still yours.</h3></div><button type="button" onClick={() => setEditOpen(false)} aria-label="Close preferences"><ChevronDown /></button></div>
              <p>Previously entered preferences remain in place. Select an area above to review it; values are not shown in this illustrative concept.</p>
              <div className="im-edit-values">{["Visit date", "Start time", "Available time", "Interests", "Budget"].map((label) => <div key={label}><span>{label}</span><b>Retained · not displayed</b></div>)}</div>
              <button type="button" className="im-edit-confirm" onClick={() => setMessage("Preference review acknowledged. This prototype does not send changes or build a journey.")}>Continue with preference review <ArrowRight /></button>
              <small>No journey is generated in this design preview.</small>
            </div>
          )}
          <div className="im-failure-trust"><span className="im-overline">AN OPEN EXPLANATION</span><p>In the full experience, the Journey Report would explain planning constraints, cost information, confidence, limitations, and recorded sources—using Verified, Estimated, Demo, and Unknown.</p></div>
        </aside>
      </div>
      <footer className="im-footer"><a href="#failure-top" className="im-brand"><span className="im-brand-symbol"><Compass strokeWidth={1.35} /></span><span>ATHAR</span></a><p>NOT ENGINE OUTPUT <i /> NOT NAVIGATION</p><button type="button" onClick={toggleEdit}>Review preferences <ArrowRight /></button></footer>
    </main>
  );
}
