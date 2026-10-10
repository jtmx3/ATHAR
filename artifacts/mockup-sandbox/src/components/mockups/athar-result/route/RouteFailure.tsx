import { useState } from "react";
import { ArrowRight, Compass, PencilLine, Plus, ShieldQuestion } from "lucide-react";
import "./route.css";

const possibleChanges = [
  "Increase available time",
  "Adjust start time",
  "Increase budget",
  "Change interests",
];

export function RouteFailure() {
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const toggle = (value: string) => {
    setSaved(false);
    setSelected((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  return (
    <main className="athar-route ar-failure">
      <header className="ar-header">
        <a className="ar-brand" href="#failure-top"><span className="ar-brand-mark"><Compass size={25} strokeWidth={1.25} /></span><span>ATHAR</span></a>
        <div className="ar-header-note">PETRA <i /> JOURNEY DESIGN</div>
        <div className="ar-sample"><span /> ILLUSTRATIVE JOURNEY</div>
      </header>

      <section className="arf-main" id="failure-top">
        <div className="arf-index"><span>JOURNEY RESULT</span><i /> ROUTE CONCEPT</div>
        <div className="arf-emblem"><ShieldQuestion size={25} strokeWidth={1.25} /></div>
        <div className="arf-copy">
          <p className="ar-kicker"><span>AN EXPLAINABLE OUTCOME</span></p>
          <h1>Journey needs<br /><em>adjustment.</em></h1>
          <p className="arf-lede">We can’t show a journey from these preferences yet. The route remains yours to reshape.</p>
          <div className="arf-reason">
            <span>ENGINE EXPLANATION</span>
            <p>Engine explanation would appear here</p>
          </div>
        </div>
        <div className="arf-route-fragment" aria-hidden="true">
          <div className="arf-frag-label">A ROUTE, STILL TO BE FOUND</div>
          <svg viewBox="0 0 420 140" preserveAspectRatio="none">
            <path d="M9 103 C82 98 83 37 164 42 S244 119 306 78 S354 23 410 30" />
            <circle cx="9" cy="103" r="5" /><circle cx="164" cy="42" r="5" /><circle cx="306" cy="78" r="5" />
          </svg>
          <div className="arf-frag-keys"><span>ENTRY</span><span>01</span><span>?</span></div>
          <p>Conceptual route motif · not a map or a proposed itinerary</p>
        </div>
      </section>

      <section className="arf-next">
        <div className="arf-next-head">
          <div><div className="ar-kicker"><span>WHAT YOU CAN CHANGE</span><i /> EXAMPLES</div><h2>Try another shape.</h2></div>
          <p>Possible preference changes — not guaranteed fixes.</p>
        </div>
        <div className="arf-options">
          {possibleChanges.map((option, index) => (
            <button type="button" key={option} className={selected.includes(option) ? "selected" : ""} onClick={() => toggle(option)} aria-pressed={selected.includes(option)}>
              <span>0{index + 1}</span><b>{option}</b><Plus size={15} />
            </button>
          ))}
        </div>
        {selected.length > 0 && <p className="arf-selection-note" role="status">Selected for local preview: {selected.join(" · ")}. No journey is generated.</p>}
      </section>

      <section className="arf-edit">
        <div className="arf-edit-copy">
          <PencilLine size={18} strokeWidth={1.4} />
          <div><h2>Edit preferences</h2><p>Your existing preferences stay in place while you review them. This local preview does not update or submit anything.</p></div>
        </div>
        <button className="arf-edit-button" onClick={() => setEditing(!editing)}>{editing ? "Close preferences" : "Edit Preferences"} <ArrowRight size={15} /></button>
        {editing && (
          <div className="arf-preferences">
            <p>Review the preference categories that shape a journey.</p>
            <div><label>Visit date <input placeholder="Not supplied" /></label><label>Start time <input placeholder="Not supplied" /></label><label>Available time <input placeholder="Not supplied" /></label><label>Budget <input placeholder="Not supplied" /></label></div>
            <button onClick={() => setSaved(true)}>Keep preferences <ArrowRight size={14} /></button>
            {saved && <span role="status">Preferences retained in this local preview. No engine request was made.</span>}
          </div>
        )}
      </section>

      <section className="arf-footnote"><div className="arf-footnote-mark"><Compass size={18} strokeWidth={1.3} /></div><p><b>ILLUSTRATIVE JOURNEY</b><br />This design shows no engine output and offers no navigation. No specific cause or remedy is inferred.</p></section>
      <footer className="ar-footer"><a className="ar-brand" href="#failure-top"><span className="ar-brand-mark"><Compass size={22} strokeWidth={1.25} /></span><span>ATHAR</span></a><span>DESIGN CONCEPT <i /> PETRA, JORDAN</span><span>Not engine output · Not navigation</span></footer>
    </main>
  );
}
