import { useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Footprints,
  Map,
  Menu,
  Route,
  Scan,
  ScrollText,
  Sparkles,
  Waypoints,
  X,
} from "lucide-react";
import "./immersive.css";

type JourneyView = "timeline" | "map" | "heritage" | "3d" | "report";

const stops = [
  { number: "01", name: "The Treasury", note: "First visit in this illustrative sequence." },
  { number: "02", name: "Royal Tombs", note: "Second visit in this illustrative sequence." },
  { number: "03", name: "Great Temple", note: "Third visit in this illustrative sequence." },
];

const summary = [
  ["Visit date", "Not supplied"],
  ["Start time", "—:—"],
  ["Available time", "Not supplied"],
  ["Interests", "Not supplied"],
  ["Budget", "Not supplied"],
  ["Planned stops", "03 illustrative"],
  ["Planned time", "Not supplied"],
  ["Remaining time", "Not supplied"],
  ["Verified planned costs", "Not supplied"],
];

const views: { id: JourneyView; label: string; icon: typeof Route }[] = [
  { id: "timeline", label: "Timeline", icon: Route },
  { id: "map", label: "Map", icon: Map },
  { id: "heritage", label: "Heritage", icon: ScrollText },
  { id: "3d", label: "3D journey", icon: Scan },
  { id: "report", label: "Journey report", icon: Waypoints },
];

export function ImmersiveJourney() {
  const [selected, setSelected] = useState(0);
  const [activeView, setActiveView] = useState<JourneyView>("timeline");
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [message, setMessage] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const selectStop = (index: number) => {
    setSelected(index);
    setMessage(`${stops[index].number} · ${stops[index].name} selected in this local prototype.`);
  };

  const chooseView = (view: JourneyView) => {
    setActiveView(view);
    setMessage(`${views.find((item) => item.id === view)?.label} view · the same illustrative journey.`);
    if (view === "report") setShowDisclosure(true);
  };

  const activateJourney = () => {
    setMessage("Journey entry preview opened. This concept does not provide navigation or use GPS.");
    document.getElementById("immersive-3d-entry")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <main className="athar-immersive">
      <header className="im-header">
        <a href="#im-top" className="im-brand" aria-label="ATHAR journey beginning">
          <span className="im-brand-symbol"><Compass strokeWidth={1.35} /></span>
          <span>ATHAR</span>
        </a>
        <p className="im-header-label">PETRA · YOUR JOURNEY</p>
        <button className="im-menu-toggle" type="button" onClick={() => setMobileMenu((open) => !open)} aria-expanded={mobileMenu} aria-label={mobileMenu ? "Close navigation" : "Open navigation"}>
          {mobileMenu ? <X /> : <Menu />}
        </button>
        <nav className={`im-header-nav${mobileMenu ? " is-open" : ""}`} aria-label="Journey sections">
          <a href="#im-sequence" onClick={() => setMobileMenu(false)}>The sequence</a>
          <a href="#im-journey-views" onClick={() => setMobileMenu(false)}>Explore this journey</a>
          <a href="#im-summary" onClick={() => setMobileMenu(false)}>Journey details</a>
        </nav>
      </header>

      <section className="im-opening" id="im-top">
        <div className="im-opening-copy">
          <div className="im-kicker"><span className="im-kicker-line" />A PERSONAL JOURNEY THROUGH PETRA</div>
          <div className="im-illustrative">ILLUSTRATIVE JOURNEY <span>·</span> DESIGN PREVIEW</div>
          <h1>Your Petra,<br /><em>in your own</em><br />sequence.</h1>
          <p className="im-opening-lede">A journey has a beginning, a rhythm, and places worth pausing for. This is one illustrative way ATHAR could bring them together.</p>
          <p className="im-honesty-line">Not engine output. Not navigation. No GPS.</p>
          <button className="im-primary-button" type="button" onClick={activateJourney}>
            Enter the journey <ArrowRight aria-hidden="true" />
          </button>
          <span className="im-button-caption">A preview of what a future 3D entry could become</span>
        </div>

        <div className="im-stage">
          <img src="/__mockup/images/petra-planner.png" alt="Petra's rose sandstone landscape, shown as a restrained photographic backdrop" />
          <div className="im-stage-shade" />
          <div className="im-stage-topline">
            <span>LANDSCAPE · PETRA</span>
            <span>ILLUSTRATIVE SPATIAL STORY</span>
          </div>
          <svg className="im-route-etch" viewBox="0 0 760 470" preserveAspectRatio="none" aria-hidden="true">
            <path className="im-route-thread" d="M79 337 C133 320 121 266 205 259 C277 252 282 208 359 202 C451 195 443 131 531 124 C608 117 620 95 684 71" />
            <path className="im-route-glint" d="M79 337 C133 320 121 266 205 259 C277 252 282 208 359 202 C451 195 443 131 531 124 C608 117 620 95 684 71" />
            <circle className="im-route-start" cx="79" cy="337" r="6" />
            <circle className={`im-route-node${selected === 0 ? " is-selected" : ""}`} cx="205" cy="259" r="7" />
            <circle className={`im-route-node${selected === 1 ? " is-selected" : ""}`} cx="359" cy="202" r="7" />
            <circle className={`im-route-node${selected === 2 ? " is-selected" : ""}`} cx="531" cy="124" r="7" />
          </svg>
          <div className="im-route-label im-start-label"><span>START · UNNUMBERED</span><b>Visitor Center</b></div>
          <button className={`im-stage-stop im-stop-one${selected === 0 ? " is-selected" : ""}`} onClick={() => selectStop(0)} type="button" aria-label="Select stop 01, The Treasury" aria-pressed={selected === 0}><span>01</span><b>The Treasury</b></button>
          <button className={`im-stage-stop im-stop-two${selected === 1 ? " is-selected" : ""}`} onClick={() => selectStop(1)} type="button" aria-label="Select stop 02, Royal Tombs" aria-pressed={selected === 1}><span>02</span><b>Royal Tombs</b></button>
          <button className={`im-stage-stop im-stop-three${selected === 2 ? " is-selected" : ""}`} onClick={() => selectStop(2)} type="button" aria-label="Select stop 03, Great Temple" aria-pressed={selected === 2}><span>03</span><b>Great Temple</b></button>
          <div className="im-stage-caption"><span>01 / 03</span><i />A SEQUENCE, NOT A ROUTE TO FOLLOW</div>
          <button className="im-stage-info" type="button" onClick={() => { setActiveView("map"); document.getElementById("im-journey-views")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span>THE SPATIAL STORY</span><ArrowDownRight aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="im-now" aria-label="Journey starting point and next visit">
        <div className="im-now-marker"><span className="im-live-dot" /><span>YOUR STARTING POINT</span></div>
        <div className="im-now-place">
          <span className="im-overline">CURRENT PLACE · BEFORE DEPARTURE</span>
          <h2>Petra Visitor Center</h2>
          <p>Start point · no simulated location</p>
        </div>
        <div className="im-now-divider" aria-hidden="true"><ArrowRight /></div>
        <div className="im-now-next">
          <span className="im-overline">NEXT VISIT · 01</span>
          <h2>The Treasury</h2>
          <p>Arrival —:— <span>·</span> Visit time not supplied</p>
        </div>
        <button type="button" className="im-next-link" onClick={() => { setSelected(0); document.getElementById("im-stop-01")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
          Go to next stop <ArrowDownRight aria-hidden="true" />
        </button>
      </section>

      <section className="im-progress" aria-label="Illustrative journey sequence">
        <div className="im-progress-head">
          <span>THE JOURNEY AT A GLANCE</span>
          <span>ENTRY → 03 ILLUSTRATIVE VISITS</span>
        </div>
        <div className="im-progress-track">
          <div className="im-track-entry">
            <span className="im-entry-mark" />
            <div><b>Petra Visitor Center</b><small>START · UNNUMBERED</small></div>
          </div>
          <div className="im-track-access"><i /><span>ENTRY / ACCESS</span><small>TRAVEL · TIME NOT SUPPLIED</small><i /></div>
          {stops.map((stop, index) => (
            <div className="im-track-part" key={stop.number}>
              <button className={`im-track-visit${selected === index ? " is-selected" : ""}`} type="button" onClick={() => selectStop(index)} aria-pressed={selected === index}>
                <span>{stop.number}</span><b>{stop.name}</b>
              </button>
              {index < stops.length - 1 && <div className="im-track-transit"><i /><span>TRAVEL</span><small>TIME NOT SUPPLIED</small><i /></div>}
            </div>
          ))}
        </div>
        <p className="im-sequence-foot">Place names and order are examples only. The line is an expressive sequence, not geographic guidance.</p>
      </section>

      <section className="im-experience" id="im-journey-views">
        <div className="im-experience-heading">
          <div>
            <div className="im-kicker"><span className="im-kicker-line" />ONE JOURNEY · FIVE WAYS TO UNDERSTAND IT</div>
            <h2>The same journey,<br /><em>closer with every view.</em></h2>
          </div>
          <p>Move from the ordered sequence into spatial context, recorded heritage, a future 3D entry, or the planning report.</p>
        </div>
        <div className="im-view-tabs" role="tablist" aria-label="Explore this same journey">
          {views.map(({ id, label, icon: Icon }) => (
            <button key={id} role="tab" aria-selected={activeView === id} className={activeView === id ? "is-active" : ""} type="button" onClick={() => chooseView(id)}>
              <Icon aria-hidden="true" /><span>{label}</span>
            </button>
          ))}
        </div>
        <div className="im-view-content" role="tabpanel">
          {activeView === "timeline" && (
            <div className="im-timeline-view" id="im-sequence">
              <div className="im-view-intro">
                <span className="im-overline">THE ORDER, MADE VISIBLE</span>
                <h3>A considered sequence,<br />from the very beginning.</h3>
                <p>The Visitor Center is the entry point, not a visit stop. Travel stays distinct from the places you choose to visit.</p>
                <div className="im-current-location-note"><span className="im-live-dot" />AT PETRA VISITOR CENTER <i /> BEFORE DEPARTURE</div>
              </div>
              <div className="im-timeline-list">
                <div className="im-entry-row">
                  <div className="im-entry-symbol"><Compass aria-hidden="true" /></div>
                  <div className="im-entry-copy"><span className="im-overline">START · UNNUMBERED ENTRY</span><h4>Petra Visitor Center</h4><p>Beginning of this illustrative journey.</p></div>
                  <span className="im-time-placeholder">Arrival —:—</span>
                </div>
                <div className="im-access-row">
                  <div className="im-access-connector"><span /><Footprints aria-hidden="true" /><span /></div>
                  <div className="im-access-copy"><b>ENTRY / ACCESS</b><span>TRAVEL · TIME NOT SUPPLIED</span><p>Illustrative traversal toward the first visit. The Siq may be part of access, not a selected stop.</p></div>
                </div>
                {stops.map((stop, index) => (
                  <div className="im-stop-cluster" key={stop.number}>
                    <article className={`im-stop-row${selected === index ? " is-selected" : ""}`} id={`im-stop-${stop.number}`} aria-current={selected === index ? "step" : undefined}>
                      <button className="im-stop-number" type="button" onClick={() => selectStop(index)} aria-label={`Select ${stop.number} ${stop.name}`} aria-pressed={selected === index}>{stop.number}</button>
                      <div className="im-stop-details">
                        <div className="im-stop-titleline"><div><span className="im-overline">ILLUSTRATIVE VISIT · {stop.number}</span><h4>{stop.name}</h4></div><span className="im-visit-schedule">Arrival —:— <i /> Departure —:—</span></div>
                        <div className="im-stop-data"><span>Visit time not supplied</span><span>Travel from previous not supplied</span></div>
                        <p className="im-stop-reason">{stop.note}</p>
                        <button className="im-context-link" type="button" onClick={() => { chooseView("heritage"); document.getElementById("im-view-tabs")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
                          Read recorded context <ArrowUpRight aria-hidden="true" />
                        </button>
                      </div>
                      <span className={`im-selection-state${selected === index ? " is-current" : ""}`}>{selected === index ? "IN FOCUS" : "VISIT"}</span>
                    </article>
                    {index < stops.length - 1 && (
                      <div className="im-between-row">
                        <span className="im-between-rule" /><span className="im-between-icon"><Footprints aria-hidden="true" /></span><div><b>TRAVEL</b><span>TIME NOT SUPPLIED</span></div><span className="im-between-rule" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          {activeView === "map" && (
            <div className="im-map-view">
              <div className="im-map-art">
                <img src="/__mockup/images/petra-planner.png" alt="" />
                <div className="im-map-wash" />
                <svg viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true"><path d="M80 325 C156 284 160 233 260 244 S340 170 420 188 S520 125 610 132 S687 90 742 62" /></svg>
                <button type="button" className="im-map-entry" onClick={() => setMessage("Petra Visitor Center · illustrative starting point selected.")}><span /><b>Visitor Center</b><small>START · UNNUMBERED</small></button>
                {stops.map((stop, index) => <button className={`im-map-marker im-marker-${index + 1}${selected === index ? " is-selected" : ""}`} key={stop.number} type="button" onClick={() => selectStop(index)} aria-pressed={selected === index}><span>{stop.number}</span><b>{stop.name}</b></button>)}
                <div className="im-map-note">ILLUSTRATIVE SEQUENCE · NOT A GEOGRAPHIC MAP OR NAVIGATION</div>
              </div>
              <div className="im-map-aside"><span className="im-overline">SPATIAL STORY · STOP {stops[selected].number}</span><h3>{stops[selected].name}</h3><p>{stops[selected].note} Select a numbered marker to synchronize this view with the timeline.</p><button type="button" onClick={() => chooseView("timeline")}>See the full sequence <ArrowRight /></button></div>
            </div>
          )}
          {activeView === "heritage" && (
            <div className="im-heritage-view">
              <div className="im-heritage-image"><img src="/__mockup/images/petra-planner.png" alt="Petra landscape photograph used as a quiet heritage-reading backdrop" /><span>LANDSCAPE STUDY · PETRA</span></div>
              <div className="im-heritage-copy"><span className="im-overline">HERITAGE · VISIT {stops[selected].number}</span><h3>{stops[selected].name}</h3><p>Take a moment with the recorded context for this place. This preview invites interpretation without inventing historical claims.</p><button type="button" onClick={() => setMessage("Recorded heritage context is not supplied in this illustrative preview.")}>Open recorded context <ArrowUpRight /></button><small>Sources are not supplied in this design preview.</small></div>
            </div>
          )}
          {activeView === "3d" && (
            <div className="im-3d-view" id="immersive-3d-entry">
              <div className="im-3d-art">
                <img src="/__mockup/images/petra-planner.png" alt="A photographic threshold for a future three-dimensional view of this journey" />
                <div className="im-3d-sheen" />
                <span className="im-3d-stamp"><Scan /> THE NEXT DIMENSION</span>
                <div className="im-3d-index">SAME JOURNEY <i /> FUTURE VIEW</div>
              </div>
              <div className="im-3d-copy"><span className="im-overline">A THRESHOLD, NOT A VIEWER</span><h3>Step into the journey<br /><em>that comes next.</em></h3><p>A future 3D experience would carry this same starting point, access, and ordered stops into a new perspective.</p><button type="button" className="im-primary-button" onClick={() => setMessage("3D entry concept opened. No viewer or reconstructed archaeology is included.")}>Enter 3D journey <ArrowRight /></button><small>No 3D viewer, route geometry, or archaeological reconstruction is shown here.</small></div>
            </div>
          )}
          {activeView === "report" && (
            <div className="im-report-view">
              <div className="im-report-intro"><span className="im-overline">THE PLANNING, IN THE OPEN</span><h3>A journey should explain<br />what it knows—and what it doesn't.</h3><p>The real Journey Report is the place for planning explanation, costs, confidence, limitations, and recorded sources.</p><button type="button" onClick={() => setShowDisclosure((open) => !open)} aria-expanded={showDisclosure}>{showDisclosure ? "Close report details" : "Open report details"} <ArrowRight /></button></div>
              <div className="im-trust-list">
                {["Verified", "Estimated", "Demo", "Unknown"].map((label, index) => <div className="im-trust-line" key={label}><span className={`im-trust-index tone-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span><b>{label}</b><span>{["Supported by a recorded source", "A planning estimate, clearly marked", "Demonstration data, not a live result", "Not supplied or not established"][index]}</span></div>)}
                {showDisclosure && <div className="im-disclosure"><Sparkles aria-hidden="true" /><p>This illustrative preview includes no engine output, cost calculation, confidence assessment, or recorded source. No item is represented as verified.</p><button type="button" onClick={() => setMessage("Report categories describe how the real journey should communicate its evidence.")}>Understood</button></div>}
              </div>
            </div>
          )}
        </div>
        <div className="im-view-switcher" id="im-view-tabs">
          {views.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => chooseView(id)} className={activeView === id ? "is-active" : ""} aria-pressed={activeView === id}><Icon aria-hidden="true" /><span>{label}</span></button>)}
        </div>
        <p className="im-live-message" aria-live="polite">{message}</p>
      </section>

      <section className="im-summary" id="im-summary">
        <div className="im-summary-heading"><div className="im-kicker"><span className="im-kicker-line" />THE SHAPE OF YOUR VISIT</div><h2>Made for your<br /><em>time in Petra.</em></h2><p>These are the details a journey holds. This preview supplies none of them as real output.</p></div>
        <dl className="im-summary-data">{summary.map(([label, value], index) => <div className={`im-summary-item${index === 5 ? " im-summary-count" : ""}`} key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="im-category-key"><span>INFORMATION CATEGORIES</span>{["Verified", "Estimated", "Demo", "Unknown"].map((item) => <i key={item}>{item}</i>)}<small>Vocabulary only · no sample item is classified as verified.</small></div>
      </section>

      <section className="im-3d-invitation" id="im-3d-footer">
        <div className="im-invite-photo"><img src="/__mockup/images/petra-planner.png" alt="" /><span>THE SAME JOURNEY · ANOTHER PERSPECTIVE</span></div>
        <div className="im-invite-copy"><span className="im-overline">A FUTURE WAY INTO PETRA</span><h2>Your journey,<br /><em>in another dimension.</em></h2><p>Enter a future 3D view of this exact same journey—from Petra Visitor Center, through access, and on to each numbered visit.</p><button className="im-primary-button" type="button" onClick={() => { chooseView("3d"); document.getElementById("im-journey-views")?.scrollIntoView({ behavior: "smooth" }); }}>Explore the 3D entry <ArrowRight /></button><small>This is an entry preview only. No viewer is included.</small></div>
      </section>

      <footer className="im-footer">
        <a href="#im-top" className="im-brand"><span className="im-brand-symbol"><Compass strokeWidth={1.35} /></span><span>ATHAR</span></a>
        <p>AN ILLUSTRATIVE DESIGN CONCEPT <i /> PETRA, JORDAN</p>
        <button type="button" onClick={() => { chooseView("report"); document.getElementById("im-journey-views")?.scrollIntoView({ behavior: "smooth" }); }}>Journey report <ArrowUpRight /></button>
      </footer>
      <div className="im-mobile-dock" aria-label="Quick journey views">
        <button type="button" onClick={() => { chooseView("map"); document.getElementById("im-journey-views")?.scrollIntoView({ behavior: "smooth" }); }}><Map /><span>Map</span></button>
        <button type="button" onClick={() => { chooseView("timeline"); document.getElementById("im-journey-views")?.scrollIntoView({ behavior: "smooth" }); }}><Route /><span>Timeline</span></button>
        <button type="button" onClick={() => { chooseView("3d"); document.getElementById("im-journey-views")?.scrollIntoView({ behavior: "smooth" }); }}><Scan /><span>3D journey</span></button>
      </div>
    </main>
  );
}
