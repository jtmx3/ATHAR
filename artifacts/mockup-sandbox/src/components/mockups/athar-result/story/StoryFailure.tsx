import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Compass, PencilLine, SlidersHorizontal } from "lucide-react";
import "./journey-story.css";

const changeOptions = [
  { number: "01", title: "Increase available time", hint: "Allow more time for this visit." },
  { number: "02", title: "Adjust start time", hint: "Try a different point of departure." },
  { number: "03", title: "Increase budget", hint: "Review the budget you entered." },
  { number: "04", title: "Change interests", hint: "Reconsider what matters most." },
];

export function StoryFailure() {
  const [editing, setEditing] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [preferences, setPreferences] = useState({ availableTime: "", startTime: "", budget: "", interests: "" });

  function toggleChoice(title: string) {
    setChosen((current) => current.includes(title) ? current.filter((item) => item !== title) : [...current, title]);
    setSaved(false);
  }

  function editPreferences() {
    setEditing(true);
    setSaved(false);
  }

  return (
    <main className="athar-story story-failure">
      <header className="story-header">
        <a className="story-brand" href="#failure-top"><span className="story-brand-mark"><Compass size={21} strokeWidth={1.35} /></span><span>ATHAR</span></a>
        <span className="story-locale">PETRA, JORDAN <i /></span>
      </header>
      <section className="failure-page" id="failure-top">
        <div className="failure-visual">
          <img src="/__mockup/images/petra-planner.png" alt="Petra limestone landscape, a quiet visual companion to the journey adjustment state" />
          <div className="failure-photo-caption"><span>ATHAR · PETRA</span><b>A journey can<br />begin again.</b><small>DESIGN CONCEPT · ILLUSTRATIVE</small></div>
        </div>
        <div className="failure-content">
          <div className="story-kicker"><span>JOURNEY RESULT</span><i /><strong>ILLUSTRATIVE JOURNEY</strong></div>
          <div className="failure-mark"><Compass size={24} strokeWidth={1.25} /></div>
          <span className="story-overline">JOURNEY NEEDS ADJUSTMENT</span>
          <h1>Let’s find another<br /><em>way through.</em></h1>
          <p className="failure-lede">ATHAR could not build a journey from these preferences. The explanation belongs here, with the details that informed it.</p>
          <p className="failure-caveat">Design concept only — not engine output or navigation.</p>
          <div className="failure-explanation"><span>ENGINE EXPLANATION</span><p>Engine explanation would appear here</p><small>No specific reason is represented in this design concept.</small></div>
          <section className="failure-adjustments">
            <div className="failure-adjust-heading"><div><span className="story-overline">WHAT YOU CAN CHANGE</span><h2>Try adjusting a preference.</h2></div><SlidersHorizontal size={17} /></div>
            <div className="failure-options">
              {changeOptions.map((option) => (
                <button className={chosen.includes(option.title) ? "is-chosen" : ""} type="button" key={option.number} onClick={() => toggleChoice(option.title)} aria-pressed={chosen.includes(option.title)}>
                  <span className="failure-option-number">{option.number}</span><span className="failure-option-copy"><b>{option.title}</b><small>{option.hint}</small></span><span className="failure-check">{chosen.includes(option.title) && <Check size={14} />}</span>
                </button>
              ))}
            </div>
            <p className="failure-conditional">Possible directions to explore — not guaranteed fixes.</p>
          </section>
          {!editing ? (
            <button className="failure-edit-button" type="button" onClick={editPreferences}><PencilLine size={15} />Edit Preferences <ArrowRight size={15} /></button>
          ) : (
            <section className="failure-editor" aria-label="Local preference editing preview">
              <div className="failure-editor-heading"><span>LOCAL PREFERENCE PREVIEW</span><button type="button" onClick={() => { setEditing(false); setSaved(false); }}>Close <ChevronDown size={14} /></button></div>
              <p>Your existing preferences stay in place. Choose a field to review; changes here are only a local design preview.</p>
              <div className="failure-editor-fields">
                <label>Available time<input value={preferences.availableTime} placeholder="Not supplied" onChange={(event) => { setPreferences((current) => ({ ...current, availableTime: event.target.value })); setSaved(false); }} /></label>
                <label>Start time<input type="time" value={preferences.startTime} onChange={(event) => { setPreferences((current) => ({ ...current, startTime: event.target.value })); setSaved(false); }} /></label>
                <label>Budget<input inputMode="decimal" value={preferences.budget} placeholder="Not supplied" onChange={(event) => { setPreferences((current) => ({ ...current, budget: event.target.value })); setSaved(false); }} /></label>
                <label>Interests<input value={preferences.interests} placeholder="Not supplied" onChange={(event) => { setPreferences((current) => ({ ...current, interests: event.target.value })); setSaved(false); }} /></label>
              </div>
              <button type="button" className="failure-save-button" onClick={() => setSaved(true)}>Keep preferences &amp; return <ArrowRight size={14} /></button>
              {saved && <p role="status" className="failure-saved"><Check size={14} />Preferences retained in this local preview. No journey was generated.</p>}
            </section>
          )}
          <p className="failure-trust-note"><span>NO RED ERROR. NO GUESSED REASON.</span><span>This concept does not generate a journey.</span></p>
        </div>
      </section>
      <footer className="story-footer"><a className="story-brand" href="#failure-top"><span className="story-brand-mark"><Compass size={19} /></span>ATHAR</a><span>ILLUSTRATIVE JOURNEY <i /> NOT ENGINE OUTPUT <i /> NOT NAVIGATION</span><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to beginning <ArrowRight size={13} /></button></footer>
    </main>
  );
}
