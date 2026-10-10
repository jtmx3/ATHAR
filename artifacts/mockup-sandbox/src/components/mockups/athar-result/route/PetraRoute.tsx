import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Compass,
  Footprints,
  Map,
  MoveUpRight,
  Route,
  ScanEye,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import "./route.css";

type Place = {
  id: string;
  number?: string;
  name: string;
  kind: "entry" | "access" | "transit" | "visit";
  short: string;
};

const places: Place[] = [
  { id: "center", name: "Visitor Center", kind: "entry", short: "START" },
  { id: "access", name: "Entry / access", kind: "access", short: "UNNUMBERED" },
  { id: "treasury", number: "01", name: "Treasury", kind: "visit", short: "VISIT STOP" },
  { id: "travel-a", name: "Travel", kind: "transit", short: "BETWEEN STOPS" },
  { id: "tombs", number: "02", name: "Royal Tombs", kind: "visit", short: "VISIT STOP" },
  { id: "travel-b", name: "Travel", kind: "transit", short: "BETWEEN STOPS" },
  { id: "temple", number: "03", name: "Great Temple", kind: "visit", short: "VISIT STOP" },
];

const stopDetails: Record<string, { note: string; position: string }> = {
  treasury: {
    note: "Recorded heritage context can be read here when a source is attached.",
    position: "First illustrative visit stop",
  },
  tombs: {
    note: "Recorded heritage context can be read here when a source is attached.",
    position: "Second illustrative visit stop",
  },
  temple: {
    note: "Recorded heritage context can be read here when a source is attached.",
    position: "Third illustrative visit stop",
  },
};

export function PetraRoute() {
  const [selected, setSelected] = useState("center");
  const [activeView, setActiveView] = useState("Map");
  const [heritageOpen, setHeritageOpen] = useState(false);
  const [threeOpen, setThreeOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const selectedPlace = places.find((place) => place.id === selected) ?? places[0];
  const selectedDetail = stopDetails[selected];

  const jumpTo = (view: string, target: string) => {
    setActiveView(view);
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="athar-route" id="route-top">
      <header className="ar-header">
        <a className="ar-brand" href="#route-top" aria-label="ATHAR, journey concept">
          <span className="ar-brand-mark"><Compass size={25} strokeWidth={1.25} /></span>
          <span>ATHAR</span>
        </a>
        <div className="ar-header-note">PETRA <i /> JORDAN</div>
        <div className="ar-sample"><span /> ILLUSTRATIVE JOURNEY</div>
      </header>

      <section className="ar-intro">
        <div className="ar-intro-copy">
          <div className="ar-kicker"><span>JOURNEY RESULT</span><i /> SPATIAL STUDY 02</div>
          <h1>Your Petra <em>route, in view.</em></h1>
          <p className="ar-intro-lede">A spatial reading of one ordered journey — from the supported entry to each visit stop.</p>
          <p className="ar-honesty">Illustrative design concept. Not engine output and not navigation.</p>
        </div>
        <div className="ar-photo" aria-label="Petra photograph, used as a restrained journey backdrop">
          <img src="/__mockup/images/petra-planner.png" alt="Petra landscape, shown as an editorial image rather than a geographic map" />
          <div className="ar-photo-veil" />
          <div className="ar-photo-caption"><span>THE ROSE CITY</span><i />A JOURNEY, CONCEPTUALLY PLACED</div>
        </div>
      </section>

      <nav className="ar-view-nav" aria-label="Views of this same journey">
        <span>ONE JOURNEY</span>
        {[
          { label: "Map", icon: Map, target: "route-map" },
          { label: "Timeline", icon: Route, target: "route-timeline" },
          { label: "Heritage", icon: BookOpen, target: "route-heritage" },
          { label: "3D", icon: ScanEye, target: "route-3d" },
          { label: "Report", icon: ShieldCheck, target: "route-report" },
        ].map(({ label, icon: Icon, target }) => (
          <button
            key={label}
            type="button"
            className={activeView === label ? "is-active" : ""}
            onClick={() => jumpTo(label, target)}
          >
            <Icon size={15} strokeWidth={1.5} />{label}<ArrowDownRight className="ar-nav-arrow" size={12} />
          </button>
        ))}
      </nav>

      <section className="ar-current-next-rail" aria-label="Current location, next visit and journey progression">
        <div className="ar-rail-place"><small>NOW · BEFORE DEPARTURE</small><b>Petra Visitor Center</b><span>Current location · no GPS</span></div>
        <ArrowRight className="ar-rail-arrow" size={17} />
        <div className="ar-rail-place ar-rail-next"><small>NEXT VISIT · 01</small><b>Treasury</b><span>Schedule not supplied</span></div>
        <div className="ar-rail-progress"><small>ORDERED PROGRESSION</small><div><i className="ar-progress-entry" /><span>ENTRY</span><b>01</b><i /><b>02</b><i /><b>03</b></div></div>
      </section>

      <section className="ar-route-section" id="route-map">
        <div className="ar-section-head">
          <div>
            <div className="ar-kicker"><span>02</span><i /> SPATIAL OVERVIEW</div>
            <h2>Follow the sequence.</h2>
          </div>
          <p className="ar-concept-label"><Map size={15} /> Conceptual representation<br /><b>Not geographic · Not navigation</b></p>
        </div>
        <div className="ar-route-stage">
          <div className="ar-route-art">
            <div className="ar-art-grain" />
            <div className="ar-art-label ar-art-label-top">PETRA <span>·</span> ORDER, NOT GEOGRAPHY</div>
            <svg className="ar-route-drawing" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true">
              <path className="ar-route-shadow" d="M102 301 C157 302 174 248 234 250 C300 252 302 170 377 173 C459 176 444 274 519 269 C601 264 591 140 665 145 C733 149 741 225 802 216" />
              <path className="ar-route-path" d="M102 301 C157 302 174 248 234 250 C300 252 302 170 377 173 C459 176 444 274 519 269 C601 264 591 140 665 145 C733 149 741 225 802 216" />
              <path className="ar-guide-line" d="M116 333 C268 350 401 323 529 337 C670 353 747 309 831 323" />
              <path className="ar-guide-line ar-guide-line-alt" d="M113 103 C244 83 332 111 465 91 C618 67 730 100 824 84" />
            </svg>
            <button className={`ar-node ar-node-center ${selected === "center" ? "selected" : ""}`} onClick={() => setSelected("center")} aria-pressed={selected === "center"}>
              <span className="ar-node-dot" /><span className="ar-node-label"><small>SUPPORTED ENTRY</small><b>Petra Visitor Center</b></span>
            </button>
            <button className={`ar-node ar-node-access ${selected === "access" ? "selected" : ""}`} onClick={() => setSelected("access")} aria-pressed={selected === "access"}>
              <span className="ar-access-symbol"><Footprints size={15} /></span><span className="ar-node-label"><small>UNNUMBERED · ACCESS</small><b>Entry / access</b><em>Siq may be traversal, not a selected stop</em></span>
            </button>
            <button className={`ar-node ar-node-1 ${selected === "treasury" ? "selected" : ""}`} onClick={() => setSelected("treasury")} aria-pressed={selected === "treasury"}>
              <span className="ar-number">01</span><span className="ar-node-label"><small>VISIT STOP</small><b>Treasury</b></span>
            </button>
            <button className={`ar-node ar-node-travel-a ${selected === "travel-a" ? "selected" : ""}`} onClick={() => setSelected("travel-a")} aria-pressed={selected === "travel-a"}>
              <span className="ar-transit-mark" /><span className="ar-transit-copy">TRAVEL <i /> TIME NOT SUPPLIED</span>
            </button>
            <button className={`ar-node ar-node-2 ${selected === "tombs" ? "selected" : ""}`} onClick={() => setSelected("tombs")} aria-pressed={selected === "tombs"}>
              <span className="ar-number">02</span><span className="ar-node-label"><small>VISIT STOP</small><b>Royal Tombs</b></span>
            </button>
            <button className={`ar-node ar-node-travel-b ${selected === "travel-b" ? "selected" : ""}`} onClick={() => setSelected("travel-b")} aria-pressed={selected === "travel-b"}>
              <span className="ar-transit-mark" /><span className="ar-transit-copy">TRAVEL <i /> TIME NOT SUPPLIED</span>
            </button>
            <button className={`ar-node ar-node-3 ${selected === "temple" ? "selected" : ""}`} onClick={() => setSelected("temple")} aria-pressed={selected === "temple"}>
              <span className="ar-number">03</span><span className="ar-node-label"><small>VISIT STOP</small><b>Great Temple</b></span>
            </button>
            <div className="ar-art-legend"><span className="ar-legend-stop" /> Numbered visit <span className="ar-legend-transit" /> Transit / access</div>
          </div>

          <aside className="ar-inspector" aria-live="polite">
            <div className="ar-inspector-top"><span>ROUTE INSPECTOR</span><span>ILLUSTRATIVE</span></div>
            <div className="ar-inspector-current">
              <span className="ar-inspector-kicker">{selectedPlace.short}</span>
              <h3>{selectedPlace.number ? <small>{selectedPlace.number}</small> : null}{selectedPlace.name}</h3>
              <p className="ar-inspector-order">{selectedDetail?.position ?? (
                selectedPlace.kind === "entry" ? "Starting point · before departure" :
                selectedPlace.kind === "access" ? "Unnumbered entry before visit stop 01" :
                selectedPlace.kind === "transit" ? "Movement between visit stops" : "Illustrative visit stop"
              )}</p>
            </div>
            <div className="ar-inspector-current-next">
              <div><small>CURRENT LOCATION</small><b>Visitor Center</b><span>Before departure · no GPS</span></div>
              <div className="ar-next-divider"><ArrowRight size={14} /></div>
              <div><small>NEXT VISIT</small><b>01 Treasury</b><span>Schedule not supplied</span></div>
            </div>
            <div className="ar-inspector-data">
              <div><span>Arrival / departure</span><b>—:— / —:—</b></div>
              <div><span>Visit time</span><b>Not supplied</b></div>
              <div><span>Travel from previous</span><b>Not supplied</b></div>
              <div><span>Interests / rationale</span><b>Not supplied</b></div>
            </div>
            <button className="ar-context-link" onClick={() => jumpTo("Heritage", "route-heritage")}>
              <BookOpen size={15} /> Read recorded context <ArrowRight size={13} />
            </button>
            <p className="ar-source-note"><CircleHelp size={13} /> Sources unspecified in this concept.</p>
          </aside>
        </div>
        <div className="ar-map-caption"><span>SCHEMATIC ROUTE</span><i />Place names and order are examples. Route line has no geographic accuracy.</div>
      </section>

      <section className="ar-summary" aria-label="Illustrative journey summary">
        <div className="ar-summary-heading">
          <span className="ar-index">01</span>
          <div><b>YOUR VISIT</b><small>SUMMARY</small></div>
        </div>
        <div className="ar-summary-values">
          <SummaryItem label="Visit date" value="—" />
          <SummaryItem label="Start time" value="—" />
          <SummaryItem label="Available time" value="—" />
          <SummaryItem label="Interests" value="Not supplied" />
          <SummaryItem label="Budget" value="—" />
        </div>
        <div className="ar-summary-plan">
          <strong>03</strong>
          <span>illustrative<br />visit stops</span>
          <i />
          <span>Planned time <b>—</b></span>
          <span>Remaining <b>—</b></span>
          <span>Verified costs <b>—</b></span>
        </div>
      </section>

      <section className="ar-timeline" id="route-timeline">
        <div className="ar-timeline-heading">
          <div className="ar-kicker"><span>03</span><i /> ORDERED JOURNEY</div>
          <h2>From entry to the final stop.</h2>
          <p>Select a place to inspect it on the route above.</p>
        </div>
        <div className="ar-sequence" role="list" aria-label="Ordered illustrative journey">
          {places.map((place, index) => (
            <div className={`ar-sequence-item ${place.kind} ${selected === place.id ? "selected" : ""}`} key={place.id} role="listitem">
              {place.kind === "transit" ? (
                <button className="ar-sequence-transit" onClick={() => setSelected(place.id)} aria-pressed={selected === place.id}>
                  <span className="ar-sequence-dash" /><span>TRAVEL</span><small>Time not supplied</small><ArrowRight size={13} />
                </button>
              ) : (
                <button className="ar-sequence-place" onClick={() => setSelected(place.id)} aria-pressed={selected === place.id}>
                  <span className={`ar-sequence-marker ${place.kind}`}>{place.number ?? (place.kind === "entry" ? "•" : <Footprints size={13} />)}</span>
                  <span className="ar-sequence-copy"><small>{place.short}</small><b>{place.name}</b><em>{place.kind === "entry" ? "Current location · before departure" : place.kind === "access" ? "Unnumbered route access · precedes stop 01" : "Arrival —:— &nbsp; Departure —:—"}</em></span>
                  {place.kind === "visit" && <span className="ar-sequence-duration">Visit time<br /><b>Not supplied</b></span>}
                  <MoveUpRight size={14} className="ar-sequence-arrow" />
                </button>
              )}
              {index < places.length - 1 && place.kind !== "transit" && <span className="ar-sequence-thread" />}
            </div>
          ))}
        </div>
      </section>

      <section className="ar-heritage" id="route-heritage">
        <div className="ar-heritage-mark"><BookOpen size={22} strokeWidth={1.2} /></div>
        <div>
          <div className="ar-kicker"><span>04</span><i /> HERITAGE</div>
          <h2>Place context beside the place.</h2>
          <p>{selectedDetail?.note ?? "Choose a numbered visit stop to see where recorded context belongs in the journey."} No historical claim or source is asserted in this concept.</p>
        </div>
        <button type="button" className="ar-text-action" onClick={() => setHeritageOpen(!heritageOpen)}>
          Explore this view <ArrowRight size={14} />
        </button>
        {heritageOpen && <p className="ar-inline-note">This is a preview of the same journey’s heritage view; recorded content is not supplied here.</p>}
      </section>

      <section className="ar-3d" id="route-3d">
        <div className="ar-3d-symbol"><ScanEye size={23} strokeWidth={1.25} /></div>
        <div className="ar-3d-copy"><div className="ar-kicker"><span>05</span><i /> A FUTURE VIEW</div><h2>See this same journey in 3D.</h2><p>An intentional entry point to a future spatial view — no viewer or reconstructed site in this prototype.</p></div>
        <button onClick={() => setThreeOpen(!threeOpen)} className="ar-3d-button">Preview 3D entry <ArrowRight size={15} /></button>
        {threeOpen && <p className="ar-three-note">This entry would open a future view of the same ordered journey. No 3D scene is included here.</p>}
      </section>

      <section className="ar-trust" id="route-report">
        <div className="ar-trust-intro">
          <div className="ar-kicker"><span>06</span><i /> JOURNEY REPORT</div>
          <h2>What we know.<br /><em>And what we don’t.</em></h2>
          <p>Planning explanation, costs, confidence, limitations and recorded sources belong with this journey.</p>
        </div>
        <div className="ar-confidence">
          <div className="ar-confidence-title">CONFIDENCE VOCABULARY <ChevronDown size={14} /></div>
          <div className="ar-confidence-list">
            <ConfidenceTerm name="Verified" desc="Supported by a recorded source" />
            <ConfidenceTerm name="Estimated" desc="A planning estimate, identified as such" />
            <ConfidenceTerm name="Demo" desc="Prototype or demonstration data" />
            <ConfidenceTerm name="Unknown" desc="Not available or not established" />
          </div>
          <p className="ar-report-disclosure">These categories explain the language ATHAR uses; this sample journey makes no verified claims.</p>
        </div>
        <button className="ar-report-button" onClick={() => setReportOpen(!reportOpen)}>
          Open journey report <ArrowRight size={15} />
        </button>
        {reportOpen && <div className="ar-report-open" role="status"><Sparkles size={14} /> Report preview: no planning output, costs, confidence assessment, limitations record, or sources are supplied in this illustrative concept.</div>}
      </section>

      <footer className="ar-footer"><a className="ar-brand" href="#route-top"><span className="ar-brand-mark"><Compass size={22} strokeWidth={1.25} /></span><span>ATHAR</span></a><span>DESIGN CONCEPT <i /> PETRA, JORDAN</span><span>Not engine output · Not navigation</span></footer>
    </main>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <div className="ar-summary-item"><small>{label}</small><b>{value}</b></div>;
}

function ConfidenceTerm({ name, desc }: { name: string; desc: string }) {
  return <div className="ar-confidence-term"><span>{name}</span><small>{desc}</small></div>;
}
