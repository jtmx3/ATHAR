import { useRef, useState } from "react";
import {
  ArrowRight, BookOpen, ChevronDown, Compass, Footprints,
  Map, ScanEye, ShieldQuestion, PencilLine, Plus,
} from "lucide-react";
import "./b-final.css";

type StopId = "center" | "access" | "treasury" | "travel-a" | "tombs" | "travel-b" | "temple";
type Place = { id: StopId; number?: string; name: string; kind: "entry" | "access" | "transit" | "visit"; short: string };
const places: Place[] = [
  { id: "center", name: "Petra Visitor Center", kind: "entry", short: "ENTRY · START" },
  { id: "access", name: "Entry / access", kind: "access", short: "UNNUMBERED ACCESS" },
  { id: "treasury", number: "01", name: "Treasury", kind: "visit", short: "VISIT STOP" },
  { id: "travel-a", name: "Travel", kind: "transit", short: "BETWEEN STOPS" },
  { id: "tombs", number: "02", name: "Royal Tombs", kind: "visit", short: "VISIT STOP" },
  { id: "travel-b", name: "Travel", kind: "transit", short: "BETWEEN STOPS" },
  { id: "temple", number: "03", name: "Great Temple", kind: "visit", short: "VISIT STOP" },
];

type ExperienceProps = { mode?: "desktop" | "deep" | "mobile-start" | "mobile-stop" };

export function BFinalExperience({ mode = "desktop" }: ExperienceProps) {
  const isDeep = mode === "deep";
  const isMobile = mode === "mobile-start" || mode === "mobile-stop";
  const [selected, setSelected] = useState<StopId>(isDeep ? "tombs" : mode === "mobile-stop" ? "treasury" : "center");
  const [heritageOpen, setHeritageOpen] = useState(false);
  const [planningOpen, setPlanningOpen] = useState(false);
  const [threeOpen, setThreeOpen] = useState(false);
  const [mobileRouteOpen, setMobileRouteOpen] = useState(mode !== "mobile-start");
  const [toast, setToast] = useState("");
  const orderList = useRef<HTMLDetailsElement>(null);
  const current = places.find((place) => place.id === selected) ?? places[0];
  const selectedVisit = current.kind === "visit";
  const targetStop = selectedVisit ? current : places[2];
  const currentPosition = current.kind === "entry" ? "Journey entry · before departure" :
    current.kind === "access" ? "Unnumbered access before stop 01" :
    current.kind === "transit" ? "Travel segment · time not supplied" :
    current.id === "treasury" ? "First illustrative visit stop" :
    current.id === "tombs" ? "Second illustrative visit stop" : "Third illustrative visit stop";

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const openOrder = () => {
    if (orderList.current) orderList.current.open = true;
    jump("bf-timeline");
  };
  const inspectPlace = (id: StopId) => {
    setSelected(id);
    if (mode === "mobile-start") setMobileRouteOpen(true);
    requestAnimationFrame(() => document.getElementById(isMobile ? "bf-inspector" : "bf-route")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const chooseVisit = () => {
    setSelected("treasury");
    setToast("");
    if (mode === "mobile-start") setMobileRouteOpen(true);
    requestAnimationFrame(() => document.getElementById(isMobile ? "bf-inspector" : "bf-route")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const openHeritage = () => {
    setSelected(selectedVisit ? current.id : "treasury");
    setHeritageOpen(true);
    requestAnimationFrame(() => jump("bf-heritage"));
  };
  const openThreeD = () => {
    setThreeOpen(true);
    announce("3D entry preview · the same illustrative journey; no viewer or reconstruction.");
    requestAnimationFrame(() => jump("bf-3d"));
  };
  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  return (
    <main className={`bfinal-root ${isDeep ? "bf-deeper" : ""} ${isMobile ? "bf-mobile-preview" : ""}`} data-mode={mode}>
      <header className="bf-header">
        <div className="bf-brand"><span className="bf-brand-mark"><Compass size={22} strokeWidth={1.25} /></span>ATHAR</div>
        <div className="bf-location">PETRA <i /> JORDAN</div>
        <div className="bf-demo"><i /> ILLUSTRATIVE JOURNEY</div>
      </header>
      {!isDeep && (
        <section className="bf-hero">
          <div>
            <div className="bf-eyebrow">JOURNEY RESULT <i /> THE PETRA ROUTE</div>
            <h1 className="bf-title">Your Petra <em>journey, in sequence.</em></h1>
            <p className="bf-subtitle">An ordered journey shaped around your visit preferences and constraints.</p>
            <p className="bf-honesty">Illustrative concept · not engine output · not navigation</p>
          </div>
          <div className="bf-hero-photo">
            <img src="/__mockup/images/petra-planner.png" alt="Petra landscape used as an editorial image, not a geographic map" />
            <span className="bf-photo-caption">PETRA · A JOURNEY, CONCEPTUALLY PLACED</span>
          </div>
        </section>
      )}
      {isDeep && (
        <section className="bf-hero bf-deep-hero">
          <div>
            <div className="bf-eyebrow">JOURNEY RESULT <i /> ORDERED ROUTE</div>
            <h1 className="bf-title">Your Petra <em>journey, in sequence.</em></h1>
            <p className="bf-subtitle">One illustrative journey, from supported entry through each selected visit.</p>
            <p className="bf-honesty">Same journey as the opening result · order illustrative, not geographic</p>
          </div>
        </section>
      )}
      <section className="bf-main-rail" aria-label="Journey start and next stop">
        <div className="bf-rail-place"><small>CURRENT / START · NO GPS</small><b>Petra Visitor Center</b><span>Entry point · not numbered as a stop</span></div>
        <ArrowRight className="bf-rail-arrow" size={16} />
        <div className="bf-rail-place"><small>NEXT VISIT · 01</small><b>Treasury</b><span>Schedule not supplied</span></div>
        <div className="bf-progression"><small>ORDERED PROGRESSION</small><div className="bf-progression-track"><i className="bf-entry-mark" />ENTRY<i />01<i />02<i />03</div></div>
        {!isMobile && <nav className="bf-view-links" aria-label="Journey sections">
          <button onClick={() => jump("bf-route")}>Route</button>
          <button onClick={openOrder}>Order</button>
          <button onClick={() => jump("bf-planning")}>Details</button>
        </nav>}
      </section>
      {isMobile && <div className="bf-mobile-progression" aria-label="Journey order: entry, unnumbered access, then visit stops">
        <small>ENTRY &amp; ACCESS → NUMBERED VISITS</small>
        <div><b>ENTRY</b><i /><span>ACCESS / TRANSIT</span><i /><b>01</b><i /><b>02</b><i /><b>03</b></div>
      </div>}
      {isMobile && <div className="bf-mobile-cta">
        <button className="bf-action primary" onClick={chooseVisit}>View stop <ArrowRight size={13} /></button>
        <button className="bf-action" onClick={openHeritage}>Heritage story</button>
        <button className="bf-action" onClick={openThreeD}>View in 3D</button>
      </div>}
      {mode === "mobile-start" && <button className="bf-route-expand" onClick={() => setMobileRouteOpen((open) => !open)} aria-expanded={mobileRouteOpen}><Map size={14} />{mobileRouteOpen ? "Hide route overview" : "View route overview"}<ChevronDown size={13} /></button>}
      {(!isMobile || mobileRouteOpen) && <section className="bf-route-section" id="bf-route">
        <div className="bf-section-heading">
          <div><div className="bf-eyebrow">01 <i /> ROUTE OVERVIEW</div><h2>From entry to each visit.</h2></div>
          <p className="bf-schematic-note"><Map size={13} /> Conceptual route<br /><b>Not geographic · not navigation</b></p>
        </div>
        {(!isMobile || mobileRouteOpen) && <div className="bf-route-stage">
          <RouteArtwork selected={selected} onSelect={inspectPlace} />
          <aside className="bf-inspector" id="bf-inspector" aria-live="polite">
            <div className="bf-inspector-top"><span>SELECTED FOR INSPECTION</span><span>ILLUSTRATIVE</span></div>
            <div className="bf-selected-stop"><small>{current.short}</small><h3>{current.number && <span>{current.number}</span>}{current.name}</h3><p>{currentPosition}</p></div>
            <div className="bf-next-mini">
              <div><small>CURRENT / START</small><b>Visitor Center</b><span>Before departure · no GPS</span></div>
              <ArrowRight className="bf-next-arrow" size={14} />
              <div><small>NEXT VISIT · 01</small><b>Treasury</b><span>Time not supplied</span></div>
            </div>
            <div className="bf-stop-facts">
              <div><span>Visit time</span><b>Not supplied</b></div>
              <div><span>Travel from previous</span><b>Not supplied</b></div>
              <div><span>Interests / rationale</span><b>Not supplied</b></div>
              <div><span>Schedule</span><b>Not supplied</b></div>
            </div>
            <div className="bf-action-row">
              <button className="bf-action primary" onClick={chooseVisit}>View stop <ArrowRight size={12} /></button>
              <button className="bf-action" onClick={openHeritage}><BookOpen size={14} />Heritage story</button>
              <button className="bf-action" onClick={openThreeD}><ScanEye size={14} />View in 3D</button>
            </div>
          </aside>
        </div>}
        {(!isMobile || mobileRouteOpen) && <div className="bf-map-caption"><b>SCHEMATIC · ORDER ONLY</b> Place order is illustrative; line has no geographic accuracy. Selection inspects a stop, it does not indicate live position or progress.</div>}
      </section>}
      <section className="bf-deep" id="bf-timeline">
        <details className="bf-order-disclosure" ref={orderList}>
          <summary>Ordered stops <ChevronDown size={13} /></summary>
          <div className="bf-deep-head">
          <p>Choose any place to inspect it on the route diagram. Stops are numbered visits; entry and travel remain distinct and unnumbered.</p>
          </div>
          <div className="bf-timeline" role="list" aria-label="Illustrative ordered journey">
          {places.map((place) => <div className={`bf-time-item ${place.kind} ${selected === place.id ? "selected" : ""}`} key={place.id} role="listitem">
            <button className="bf-timeline-choice" onClick={() => inspectPlace(place.id)} aria-pressed={selected === place.id} aria-label={`Inspect ${place.name}`}>
              <span className="bf-time-mark">{place.number ?? (place.kind === "entry" ? "·" : place.kind === "access" ? <Footprints size={12} /> : "")}</span>
              {place.kind === "transit" ? <><small>TRAVEL</small><b>—</b><em>Time not supplied</em></> : <><small>{place.short}</small><b>{place.name}</b><em>{place.kind === "entry" ? "Entry · before departure" : place.kind === "access" ? "Unnumbered · before 01" : "Visit time not supplied"}</em></>}
            </button>
          </div>)}
          </div>
          <div className="bf-inspect-note"><b>{current.number ? `${current.number} · ` : ""}{current.name}</b><span>Selected for inspection only. This does not represent GPS position or visit progress.</span></div>
        </details>
        <div className="bf-deep-extras">
          <div className="bf-extra-panel" id="bf-heritage"><div className="bf-eyebrow">03 <i /> HERITAGE STORY</div><h3>Context belongs beside the stop.</h3><p>{targetStop.number} {targetStop.name} · Recorded heritage text and sources are not supplied in this illustrative concept.</p><button onClick={() => setHeritageOpen((open) => !open)}><BookOpen size={13} />{heritageOpen ? "Close heritage preview" : "Open heritage story"} <ArrowRight size={12} /></button>{heritageOpen && <p role="status">Heritage story preview: this entry is attached to {targetStop.name} in the same journey. No historical claim or source is asserted.</p>}</div>
        </div>
      </section>
      <section className="bf-3d-portal" id="bf-3d" aria-label="Explore this same journey in 3D">
        <div className="bf-portal-copy">
          <div className="bf-eyebrow">SAME JOURNEY <i /> A SPATIAL VIEW</div>
          <h2>Explore journey <em>in 3D.</em></h2>
          <p>This is a portal to the same ordered journey — not a separate Petra experience. No viewer or reconstruction is included in this concept.</p>
        </div>
        <button className="bf-portal-button" onClick={() => { setThreeOpen((open) => !open); announce("Portal preview · this same illustrative journey; no 3D scene is rendered."); }}>
          <span>Explore journey in 3D</span><ArrowRight size={17} />
        </button>
        {threeOpen && <p className="bf-portal-status" role="status">Future 3D entry would carry the same illustrative journey. No scene is rendered here.</p>}
      </section>
      <section className="bf-summary" aria-label="Illustrative planning summary">
        <div className="bf-summary-title">YOUR VISIT<b>Planning summary</b></div>
        <div className="bf-summary-fields">
          <div><small>Visit date</small><b>—</b></div><div><small>Start time</small><b>—</b></div><div><small>Available time</small><b>—</b></div><div><small>Interests</small><b>Not supplied</b></div><div><small>Budget</small><b>—</b></div>
        </div>
        <div className="bf-plan-note"><strong>03</strong><span>illustrative visit stops</span><i /><span>Planned time<b>—</b></span><span>Remaining<b>—</b></span><span>Verified costs<b>—</b></span></div>
      </section>
      {isMobile && <div className="bf-details-link" id="bf-planning"><button onClick={() => setPlanningOpen((open) => !open)}>PLANNING DETAILS &amp; SOURCES <ChevronDown size={13} /></button><span>Unknown where not supplied</span></div>}
      {isMobile && planningOpen && <PlanningDisclosure />}
      {!isMobile && <section className="bf-details-link" id="bf-planning">
        <button onClick={() => setPlanningOpen((open) => !open)}>PLANNING DETAILS &amp; SOURCES <ChevronDown size={13} /></button>
        <span>Confidence, limitations, costs and sources · progressively disclosed</span>
      </section>}
      {!isMobile && planningOpen && <PlanningDisclosure />}
      {!isMobile && <footer className="bf-footer"><div className="bf-brand"><span className="bf-brand-mark"><Compass size={20} strokeWidth={1.25} /></span>ATHAR</div><span>DESIGN CONCEPT · PETRA, JORDAN</span><span>NOT ENGINE OUTPUT · NOT NAVIGATION</span></footer>}
      {toast && <div className="bf-toast" role="status">{toast}</div>}
    </main>
  );
}

function RouteArtwork({ selected, onSelect }: { selected: StopId; onSelect: (id: StopId) => void }) {
  const labels: Record<StopId, string> = {
    center: "Petra Visitor Center", access: "Entry / access", treasury: "Treasury",
    "travel-a": "Travel between Treasury and Royal Tombs", tombs: "Royal Tombs",
    "travel-b": "Travel between Royal Tombs and Great Temple", temple: "Great Temple",
  };
  return <div className="bf-route-art">
    <div className="bf-topo" /><div className="bf-art-label">PETRA <span>·</span> ORDER, NOT GEOGRAPHY</div>
    <svg className="bf-route-svg" viewBox="0 0 900 350" preserveAspectRatio="none" aria-hidden="true">
      <path className="bf-route-under" d="M85 251 C150 252 165 204 229 207 C295 210 309 134 376 139 C453 145 452 225 522 223 C596 221 601 110 666 114 C730 118 752 183 823 172" />
      <path className="bf-route-line" d="M85 251 C150 252 165 204 229 207 C295 210 309 134 376 139 C453 145 452 225 522 223 C596 221 601 110 666 114 C730 118 752 183 823 172" />
      <path className="bf-route-direction" d="M100 285 C255 301 389 275 531 293 C669 307 746 270 842 280" />
      <path className="bf-route-direction" d="M97 75 C238 58 350 79 463 64 C600 45 728 69 837 54" />
    </svg>
    <button className={`bf-node center ${selected === "center" ? "active" : ""}`} onClick={() => onSelect("center")} aria-pressed={selected === "center"} aria-label={`Inspect ${labels.center}`}><span className="bf-start-dot" /><span className="bf-node-copy"><small>ENTRY · NOT A STOP</small><b>Visitor Center</b></span></button>
    <button className={`bf-node access ${selected === "access" ? "active" : ""}`} onClick={() => onSelect("access")} aria-pressed={selected === "access"} aria-label={`Inspect ${labels.access}`}><span className="bf-access-mark"><Footprints size={12} /></span><span className="bf-node-copy"><small>UNNUMBERED · ACCESS</small><b>Entry / access</b><em>Siq may be traversal, not a selected visit</em></span></button>
    <button className={`bf-node treasury ${selected === "treasury" ? "active" : ""}`} onClick={() => onSelect("treasury")} aria-pressed={selected === "treasury"} aria-label={`Inspect ${labels.treasury}`}><span className="bf-stop-number">01</span><span className="bf-node-copy"><small>VISIT STOP</small><b>Treasury</b></span></button>
    <button className={`bf-node travel-a ${selected === "travel-a" ? "active" : ""}`} onClick={() => onSelect("travel-a")} aria-pressed={selected === "travel-a"} aria-label={`Inspect ${labels["travel-a"]}`}><span className="bf-travel-mark" /><span className="bf-travel-copy">TRAVEL · TIME NOT SUPPLIED</span></button>
    <button className={`bf-node tombs ${selected === "tombs" ? "active" : ""}`} onClick={() => onSelect("tombs")} aria-pressed={selected === "tombs"} aria-label={`Inspect ${labels.tombs}`}><span className="bf-stop-number">02</span><span className="bf-node-copy"><small>VISIT STOP</small><b>Royal Tombs</b></span></button>
    <button className={`bf-node travel-b ${selected === "travel-b" ? "active" : ""}`} onClick={() => onSelect("travel-b")} aria-pressed={selected === "travel-b"} aria-label={`Inspect ${labels["travel-b"]}`}><span className="bf-travel-mark" /><span className="bf-travel-copy">TRAVEL · TIME NOT SUPPLIED</span></button>
    <button className={`bf-node temple ${selected === "temple" ? "active" : ""}`} onClick={() => onSelect("temple")} aria-pressed={selected === "temple"} aria-label={`Inspect ${labels.temple}`}><span className="bf-stop-number">03</span><span className="bf-node-copy"><small>VISIT STOP</small><b>Great Temple</b></span></button>
    <div className="bf-art-legend"><i className="bf-legend-stop" /> Numbered visit <i className="bf-legend-access" /> Entry / transit</div>
  </div>;
}

function PlanningDisclosure() {
  return <div className="bf-disclosure">
    <h3>Planning details &amp; sources</h3>
    <div className="bf-disclosure-grid">
      <div><b>Verified</b><span>Supported by a recorded source. No verified output is supplied here.</span></div>
      <div><b>Estimated</b><span>A planning estimate, clearly identified as such. None supplied.</span></div>
      <div><b>Demo</b><span>Illustrative names and ordering in this design concept.</span></div>
      <div><b>Unknown</b><span>Dates, start, time, interests, budget, costs and sources not supplied.</span></div>
    </div>
    <p className="bf-disclosure-note">Planning explanation, limitations and sources would accompany the Journey Report. No timing, cost, route geometry or confidence is asserted.</p>
    <details className="bf-report-preview">
      <summary>Journey Report · inspect this journey’s planning</summary>
      <p>Illustrative report preview — not engine output.</p>
      <p>Planning explanation — not supplied.<br />Verified planned costs — not supplied.<br />Limitations — not supplied.<br />Recorded sources — not supplied.</p>
    </details>
  </div>;
}

const possibleChanges = ["Adjust available time", "Adjust start time", "Adjust budget", "Change interests"];
export function BFinalFailureScreen() {
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [retained, setRetained] = useState(false);
  const toggle = (option: string) => { setRetained(false); setSelected((now) => now.includes(option) ? now.filter((item) => item !== option) : [...now, option]); };
  return <main className="bfinal-root bff-root">
    <header className="bf-header"><div className="bf-brand"><span className="bf-brand-mark"><Compass size={22} strokeWidth={1.25} /></span>ATHAR</div><div className="bf-location">PETRA <i /> JOURNEY DESIGN</div><div className="bf-demo"><i /> ILLUSTRATIVE JOURNEY</div></header>
    <section className="bff-main">
      <div className="bff-copy">
        <div className="bf-eyebrow">JOURNEY RESULT <i /> AN EXPLAINABLE OUTCOME</div>
        <h1>Journey needs<br /><em>adjustment.</em></h1>
        <p>ATHAR could not build the current journey attempt. The preferences remain yours to review; no specific cause or remedy is inferred here.</p>
        <div className="bff-explain"><small>ENGINE EXPLANATION · PLACEHOLDER</small><b>Engine explanation would appear here</b><small style={{display:"block", marginTop:7}}>CONSTRAINT CATEGORY · PLACEHOLDER</small><b>Not supplied</b></div>
      </div>
      <div className="bff-motif" aria-label="Abstract route motif, not an itinerary">
        <small>A JOURNEY, STILL TO BE SHAPED</small>
        <svg viewBox="0 0 420 130" preserveAspectRatio="none"><path d="M8 99 C80 94 92 35 164 42 S239 111 304 75 S355 19 412 28" /><circle cx="8" cy="99" r="5" /><circle cx="164" cy="42" r="5" /><circle cx="304" cy="75" r="5" /></svg>
        <div className="bff-motif-key"><span>ENTRY</span><span>01</span><span>?</span></div>
        <p>Conceptual linework · not a map, proposed route or cause</p>
      </div>
    </section>
    <section className="bff-actions">
      <div className="bff-actions-head"><div><div className="bf-eyebrow">POSSIBLE PREFERENCE CHANGES <i /> EXAMPLES</div><h2>Try a different shape.</h2></div><p>These may help; they are not guaranteed fixes.</p></div>
      <div className="bff-options">{possibleChanges.map((option, index) => <button key={option} className={selected.includes(option) ? "selected" : ""} onClick={() => toggle(option)} aria-pressed={selected.includes(option)}><span>0{index + 1}</span><b>{option}</b><Plus size={13} /></button>)}</div>
      <p className="bff-possible">Possible changes only. This preview does not retry journey generation.</p>
      {selected.length > 0 && <p className="bff-selected" role="status">Selected locally: {selected.join(" · ")}. No preferences submitted.</p>}
    </section>
    <section className="bff-edit">
      <div className="bff-edit-copy"><PencilLine size={17} strokeWidth={1.4} /><div><h2>Edit preferences</h2><p>Review locally. Your existing preferences are retained; edits here are not saved to an account or sent to the engine.</p></div></div>
      <button className="bff-edit-button" onClick={() => setEditing((open) => !open)}>{editing ? "Close preferences" : "Edit Preferences"} <ArrowRight size={13} /></button>
      {editing && <div className="bff-preferences"><p>Optional local review · blank fields mean not supplied.</p><div className="bff-fields">{["Visit date", "Start time", "Available time", "Budget"].map((label) => <label key={label}>{label}<input aria-label={label} placeholder="Not supplied" /></label>)}</div><button className="bff-retain" onClick={() => setRetained(true)}>Keep preferences <ArrowRight size={12} /></button>{retained && <span className="bff-retained" role="status">Retained in this local preview only. No engine request was made.</span>}</div>}
    </section>
    <section className="bff-footnote"><div className="bff-footnote-mark"><ShieldQuestion size={15} /></div><p><b>ILLUSTRATIVE FAILURE STATE</b><br />No engine output, specific constraint, or guaranteed fix is represented.</p></section>
    <footer className="bf-footer"><div className="bf-brand"><span className="bf-brand-mark"><Compass size={19} strokeWidth={1.25} /></span>ATHAR</div><span>DESIGN CONCEPT · PETRA, JORDAN</span><span>NOT ENGINE OUTPUT · NOT NAVIGATION</span></footer>
  </main>;
}
