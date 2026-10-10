import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  Compass,
  Footprints,
  Map,
  MapPin,
  MoveUpRight,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";
import "./journey-story.css";

type Stop = {
  number: string;
  name: string;
  phrase: string;
};

const stops: Stop[] = [
  { number: "01", name: "Treasury", phrase: "First selected visit in this illustrative sequence." },
  { number: "02", name: "Royal Tombs", phrase: "Second selected visit in this illustrative sequence." },
  { number: "03", name: "Great Temple", phrase: "Third selected visit in this illustrative sequence." },
];

const viewOptions = [
  { id: "map", label: "Map", icon: Map },
  { id: "timeline", label: "Timeline", icon: Waypoints },
  { id: "heritage", label: "Heritage", icon: BookOpen },
  { id: "3d", label: "3D journey", icon: Compass },
  { id: "report", label: "Journey report", icon: ShieldCheck },
] as const;

type ViewId = (typeof viewOptions)[number]["id"];

function ViewPreview({ view, stop, onSelectStop }: { view: ViewId; stop: Stop; onSelectStop: (stop: Stop) => void }) {
  if (view === "map") {
    return (
      <div className="story-map" aria-label="Conceptual, not-to-scale journey order">
        <div className="story-map-caption"><span>ORDER OF PLACES</span><span>CONCEPT · NOT TO SCALE</span></div>
        <div className="story-map-path">
          <div className="story-map-entry"><i /><span><small>START · ENTRY</small>Petra Visitor Center</span></div>
          <div className="story-map-access"><i /><span><small>UNNUMBERED</small>Entry / access <em>· traversal only</em></span></div>
          {stops.map((item, index) => (
            <button className={`story-map-stop ${index === 0 ? "is-next" : ""} ${stop.number === item.number ? "is-selected" : ""}`} type="button" key={item.number} aria-label={`Select stop ${item.number}, ${item.name} in the journey`} aria-pressed={stop.number === item.number} onClick={() => onSelectStop(item)}>
              <i>{item.number}</i><span><small>{index === 0 ? "NEXT VISIT" : `VISIT ${item.number}`}</small>{item.name}</span>
              {index < stops.length - 1 && <div className="story-map-travel"><b /><span>TRAVEL</span></div>}
            </button>
          ))}
        </div>
        <p className="story-map-note">Sequence only. This illustration does not show verified geography or navigation.</p>
      </div>
    );
  }

  if (view === "timeline") {
    return (
      <div className="story-view-copy">
        <span className="story-overline">ONE ORDERED JOURNEY</span>
        <h3>From entry to visit.</h3>
        <p>Read the same sample journey in chronological order. Entry/access is shown separately; travel is not a visit stop.</p>
        <div className="story-mini-sequence">
          <span>Visitor Center</span><i>→</i><span>Access</span><i>→</i><b>01 Treasury</b><i>→</i><span>02 Royal Tombs</span><i>→</i><span>03 Great Temple</span>
        </div>
      </div>
    );
  }

  if (view === "heritage") {
    return (
      <div className="story-view-copy story-view-heritage">
        <span className="story-overline">RECORDED CONTEXT · {stop.number}</span>
        <h3>Meet this place with context.</h3>
        <p>Open a heritage entry for recorded interpretation connected to {stop.name}. Context and references would be shown together; none are supplied in this illustrative preview.</p>
        <button className="story-text-action" type="button" onClick={() => document.getElementById("story-trust")?.scrollIntoView({ behavior: "smooth" })}>
          How ATHAR presents sources <ArrowRight size={15} />
        </button>
      </div>
    );
  }

  if (view === "3d") {
    return (
      <div className="story-3d-preview">
        <img src="/__mockup/images/petra-planner.png" alt="Petra landscape photograph used as a restrained preview for the future 3D journey" />
        <div className="story-3d-overlay"><span>THE SAME JOURNEY · SPATIAL VIEW</span><b>A closer way to explore.</b><small>Future 3D experience · viewer not included</small></div>
        <span className="story-3d-index">03 / 03</span>
      </div>
    );
  }

  return (
    <div className="story-view-copy story-report">
      <span className="story-overline">A CLEAR ACCOUNT OF THE PLAN</span>
      <h3>Nothing hidden in the margins.</h3>
      <p>Journey Report is where planning explanation, costs, confidence, limitations and recorded sources belong.</p>
      <details className="story-report-details">
        <summary>Open the report preview <ChevronDown size={15} /></summary>
        <div className="story-report-grid">
          <p><b>Planning explanation</b><span>Not supplied in this illustrative journey.</span></p>
          <p><b>Cost information</b><span>Verified planned costs: —</span></p>
          <p><b>Confidence</b><span>Verified · Estimated · Demo · Unknown</span></p>
          <p><b>Limitations &amp; sources</b><span>Sources unspecified. No engine output is represented.</span></p>
        </div>
      </details>
    </div>
  );
}

function SummaryRow() {
  const items = [
    ["Visit date", "—"],
    ["Start time", "—"],
    ["Available time", "—"],
    ["Interests", "Not supplied"],
    ["Budget", "—"],
    ["Planned stops", "3 illustrative"],
    ["Planned time", "—"],
    ["Remaining time", "—"],
    ["Verified planned costs", "—"],
  ];
  return (
    <section className="story-summary" aria-label="Journey summary">
      <div className="story-summary-heading"><span>THE VISIT, AT A GLANCE</span><span>VALUES NOT SUPPLIED</span></div>
      <dl>
        {items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  );
}

export function JourneyStory() {
  const [activeView, setActiveView] = useState<ViewId>("map");
  const [selectedStop, setSelectedStop] = useState(stops[0]);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <main className="athar-story">
      <header className="story-header">
        <a className="story-brand" href="#story-top" aria-label="ATHAR, back to journey beginning">
          <span className="story-brand-mark"><Compass size={21} strokeWidth={1.35} /></span><span>ATHAR</span>
        </a>
        <nav aria-label="Journey sections">
          <a href="#story-journey">Your journey</a>
          <a href="#story-views">Explore</a>
          <a href="#story-trust">Trust &amp; sources</a>
        </nav>
        <span className="story-locale">PETRA, JORDAN <i /></span>
      </header>

      <section className="story-intro" id="story-top">
        <div className="story-intro-copy">
          <div className="story-kicker"><span>ATHAR · JOURNEY RESULT</span><i /> <strong>ILLUSTRATIVE JOURNEY</strong></div>
          <h1>Your Petra <em>journey</em>,<br />in order.</h1>
          <p className="story-lede">Begin at the Visitor Center. Follow numbered visits with transit kept distinct.</p>
          <p className="story-caveat"><CircleHelp size={14} /> Design concept only — not engine output or navigation.</p>
          <a className="story-start-link" href="#story-journey">Follow the journey <ArrowDownRight size={16} /></a>
        </div>
        <figure className="story-hero-photo">
          <img src="/__mockup/images/petra-planner.png" alt="Warm limestone landscape in Petra, shown as a restrained journey portrait" />
          <figcaption><span>01—03</span> A SAMPLE ORDER OF PLACES <i /> PETRA</figcaption>
          <div className="story-photo-note"><span>ILLUSTRATIVE SEQUENCE</span><b>Entry → visit → travel</b></div>
        </figure>
      </section>

      <section className="story-progress" aria-label="Current journey position">
        <div className="story-progress-current"><span className="story-position-mark"><MapPin size={16} /></span><div><small>CURRENT POSITION</small><b>Visitor Center</b><span>Before departure</span></div></div>
        <div className="story-progress-line"><span>ENTRY</span><i /><b>01</b><i /><b>02</b><i /><b>03</b><span>END</span></div>
        <div className="story-progress-next"><span className="story-next-number">01</span><div><small>NEXT VISIT</small><b>Treasury</b><span>Visit time not supplied</span></div><MoveUpRight size={17} /></div>
      </section>
      <div className="story-mobile-access"><Footprints size={13} /><span><b>ENTRY / ACCESS</b> · Unnumbered traversal · time not supplied</span></div>

      <section className="story-main" id="story-journey">
        <div className="story-section-heading">
          <div><span className="story-overline">CHRONOLOGICAL JOURNEY <i /> 3 SAMPLE VISITS</span><h2>One passage.<br /><em>Three selected places.</em></h2></div>
          <p>Place names and order are examples for this design study, not a suggested itinerary.</p>
        </div>

        <div className="story-columns">
          <ol className="story-timeline" aria-label="Illustrative ordered journey">
            <li className="story-entry">
              <div className="story-spine story-spine-entry"><span className="story-entry-dot"><MapPin size={15} /></span><i /></div>
              <div className="story-entry-content">
                <div className="story-event-label"><span>JOURNEY BEGINS</span><i /></div>
                <h3>Petra Visitor Center</h3>
                <p>Start point <span>·</span> Arrival —:—</p>
                <div className="story-entry-access"><span>ENTRY / ACCESS</span><p>Separate from selected visits. A passage such as the Siq may be access, not a selected stop.</p><small><Footprints size={13} /> Travel time not supplied</small></div>
              </div>
            </li>
            {stops.map((stop, index) => (
              <li className={`story-stop ${index === 0 ? "story-stop-next" : ""} ${selectedStop.number === stop.number ? "story-stop-selected" : ""}`} id={`story-stop-${stop.number}`} key={stop.number}>
                <div className="story-spine"><button type="button" className="story-stop-number" onClick={() => setSelectedStop(stop)} aria-label={`Select stop ${stop.number}, ${stop.name}`} aria-pressed={selectedStop.number === stop.number}>{stop.number}</button>{index < stops.length - 1 && <i />}</div>
                <article className="story-stop-content">
                  <div className="story-stop-overline"><span>{index === 0 ? "NEXT VISIT" : `SELECTED VISIT ${stop.number}`}</span><span className="story-category story-category-demo">DEMO</span></div>
                  <button className="story-place-button" type="button" onClick={() => setSelectedStop(stop)} aria-pressed={selectedStop.number === stop.number}>
                    <h3>{stop.name}</h3><ArrowRight size={16} />
                  </button>
                  <div className="story-time-grid"><p><small>ARRIVAL</small><b>—:—</b></p><p><small>DEPARTURE</small><b>—:—</b></p><p><small>VISIT TIME</small><b>Not supplied</b></p></div>
                  <p className="story-stop-reason">{stop.phrase}</p>
                  <div className="story-stop-actions">
                    <span><BookOpen size={14} /> Heritage entry <small>Recorded context</small></span>
                    <span><Footprints size={14} /> Travel from previous <small>Not supplied</small></span>
                  </div>
                  {index === 0 && <span className="story-current-flag"><Sparkles size={12} /> UP NEXT</span>}
                </article>
                {index < stops.length - 1 && <div className="story-transit"><span className="story-transit-symbol"><Footprints size={14} /></span><div><b>TRAVEL</b><span>Between selected visits <i /> Time not supplied</span></div><span className="story-transit-mark">UNNUMBERED</span></div>}
              </li>
            ))}
          </ol>

          <aside className="story-inspector" id="story-views">
            <div className="story-inspector-header"><span>THE SAME JOURNEY, ANOTHER VIEW</span><span>01 / 05</span></div>
            <div className="story-view-tabs" role="tablist" aria-label="Explore this same journey">
              {viewOptions.map(({ id, label, icon: Icon }) => (
                <button type="button" role="tab" aria-selected={activeView === id} key={id} onClick={() => setActiveView(id)}><Icon size={15} /><span>{label}</span></button>
              ))}
            </div>
            <div className="story-view-panel" role="tabpanel">
              <ViewPreview view={activeView} stop={selectedStop} onSelectStop={setSelectedStop} />
            </div>
            <div className="story-inspector-footer"><span><MapPin size={13} /> FOCUS: {selectedStop.number} {selectedStop.name.toUpperCase()}</span><span>Same illustrative journey</span></div>
          </aside>
        </div>
      </section>

      <div className="story-summary-mobile">
        <button type="button" aria-expanded={mobileSummaryOpen} onClick={() => setMobileSummaryOpen(!mobileSummaryOpen)}>
          Journey summary <span>Illustrative inputs <ChevronDown size={15} /></span>
        </button>
        {mobileSummaryOpen && <SummaryRow />}
      </div>
      <div className="story-desktop-summary"><SummaryRow /></div>

      <section className="story-trust" id="story-trust">
        <div className="story-trust-intro"><span className="story-overline">CLARITY, AT EVERY STEP</span><h2>Good journeys<br /><em>show their workings.</em></h2><p>Confidence belongs beside the information it describes — never as a single invented score.</p></div>
        <div className="story-trust-content">
          <div className="story-legend">
            <span className="story-category story-category-verified">VERIFIED</span>
            <span className="story-category story-category-estimated">ESTIMATED</span>
            <span className="story-category story-category-demo">DEMO</span>
            <span className="story-category story-category-unknown">UNKNOWN</span>
          </div>
          <p>These are ATHAR’s information categories. This sample is illustrative; no facts or values here are presented as verified.</p>
          <details className="story-disclosure">
            <summary><span>How to read this example</span><ChevronDown size={16} /></summary>
            <div className="story-disclosure-body">
              <p><b>Planning explanation</b><span>This concept does not represent engine output.</span></p>
              <p><b>Costs &amp; time</b><span>Not supplied. No verified costs, visit durations or travel times are claimed.</span></p>
              <p><b>Limitations</b><span>The place order is illustrative; there is no navigation or verified route geometry.</span></p>
              <p><b>Recorded sources</b><span>Unspecified in this preview.</span></p>
            </div>
          </details>
          <button className="story-report-link" type="button" onClick={() => { setActiveView("report"); document.getElementById("story-views")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
            <span>Journey Report <small>Explanation, costs, confidence &amp; sources</small></span><ArrowRight size={17} />
          </button>
        </div>
      </section>

      <section className="story-next-step">
        <div><span className="story-overline">A JOURNEY THAT MOVES WITH YOU</span><h2>See this same journey<br /><em>from a new perspective.</em></h2><p>A future 3D view would carry this same entry and stop order into a spatial experience.</p></div>
        <button type="button" onClick={() => { setActiveView("3d"); document.getElementById("story-views")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
          <span className="story-3d-button-mark"><Compass size={20} /></span><span><b>Explore journey in 3D</b><small>Preview entry only · no 3D viewer</small></span><ArrowRight size={17} />
        </button>
      </section>

      <footer className="story-footer"><a className="story-brand" href="#story-top"><span className="story-brand-mark"><Compass size={19} /></span>ATHAR</a><span>ILLUSTRATIVE JOURNEY <i /> NOT ENGINE OUTPUT <i /> NOT NAVIGATION</span><button type="button" onClick={() => { setNotice("This is a local design preview. No live map or navigation is connected."); window.setTimeout(() => setNotice(""), 3200); }}>About this preview <ArrowRight size={13} /></button></footer>
      {notice && <div className="story-toast" role="status"><Check size={15} />{notice}</div>}
      <div className="story-mobile-actions"><button type="button" onClick={() => { setActiveView("map"); document.getElementById("story-views")?.scrollIntoView({ behavior: "smooth" }); }}><Map size={17} />Map</button><button type="button" onClick={() => { setActiveView("3d"); document.getElementById("story-views")?.scrollIntoView({ behavior: "smooth" }); }}><Compass size={17} />3D journey</button></div>
    </main>
  );
}
