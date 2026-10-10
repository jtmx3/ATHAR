import { useEffect, useRef, useState } from "react";
import { illustrativeJourney, entryName, numberLabel } from "../_shared";
import "./_group.css";

type Mode = "opening" | "selected" | "overview" | "playing" | "mobile" | "preparing";
const supportedNames = ["Treasury", "Monastery", "Royal Tombs", "Theatre", "Great Temple", "Qasr al-Bint"];
const nLabel = (i: number) => numberLabel(illustrativeJourney[i]?.order ?? i + 1);

function LandmarkStudy({ name }: { name: string }) {
  if (name === "Treasury") return <>
    <path d="M-82-40 76-40 97-52-61-52Z" fill="#e0bd99"/><path d="M-82-40H76V70H-82Z" fill="url(#af-plate)" stroke="#765247" strokeWidth="2"/>
    <path d="M76-40 97-52V59L76 71Z" fill="#754f45"/><path d="M-90 70H78L98 59V73L78 84H-90Z" fill="#79584c"/>
    <path d="M-75 64V-4H75V64Z" fill="#c9a383" stroke="#805b4c"/><path d="M-82-5H82L0-61Z" fill="#d7b18e" stroke="#805a4d" strokeWidth="2"/>
    <path d="M-68 8H68V58H-68Z" fill="#b78b6e"/><path d="M-11 15H11V58H-11Z" fill="#543a33"/>
    <g fill="#e0bd98" stroke="#815d4f" strokeWidth="1"><path d="M-61 9H-54V57H-61ZM-40 9H-33V57H-40ZM-19 9H-12V57H-19ZM12 9H19V57H12ZM33 9H40V57H33ZM54 9H61V57H54Z"/></g>
    <path d="M-52-70-22-91-13-79M52-70 22-91 13-79" fill="none" stroke="#8b6353" strokeWidth="8"/>
    <path d="M-23-88V-103Q0-124 23-103V-88Z" fill="#c79f7e" stroke="#795548" strokeWidth="2"/><path d="M-27-88H27V-81H-27Z" fill="#815b4c"/>
    <path d="M-17-102V-89M-6-108V-89M6-108V-89M17-102V-89" stroke="#805b4c" strokeWidth="3"/>
    <path d="M0-127 13-115 8-112 0-119-8-112-13-115Z" fill="#e0bd99" stroke="#805a4d" strokeWidth="1.5"/>
  </>;
  if (name === "Theatre") return <>
    <path d="M-79 39a79 79 0 0 1 158 0v29H-79Z" fill="#bd9878" stroke="#785346" strokeWidth="2"/>
    <path d="M-64 40a64 64 0 0 1 128 0M-51 42a51 51 0 0 1 102 0M-37 44a37 37 0 0 1 74 0M-22 46a22 22 0 0 1 44 0" fill="none" stroke="#805a4c" strokeWidth="5"/>
    <path d="M-79 53H79V68H-79Z" fill="#79574b"/><path d="M-11 68V42H11V68Z" fill="#584038"/>
    <path d="M79 39 94 29V60L79 69Z" fill="#6f4d43"/>
  </>;
  if (name === "Great Temple") return <>
    <path d="M-67 55H67V69H-67Z" fill="#79574b"/><path d="M-58 43H58V56H-58Z" fill="#c39b7a" stroke="#785648"/>
    <path d="M-53 14H53V43H-53Z" fill="#bd9878" stroke="#785648" strokeWidth="2"/><path d="M-66 14 0-15 66 14Z" fill="#dfbf9b" stroke="#805e50" strokeWidth="2"/>
    <path d="M-42 17V42M-14 17V42M14 17V42M42 17V42" stroke="#765348" strokeWidth="10"/>
    <path d="M-59 44H59V50H-59Z" fill="#78564a"/><path d="M53 14 68 5V41L53 47Z" fill="#79564a"/>
  </>;
  if (name === "Qasr al-Bint") return <>
    <path d="M-54 63V-8L-40-23V-40H38V-23L54-8V63Z" fill="#c29b7a" stroke="#805a4d" strokeWidth="2"/>
    <path d="M-39-22H39M-53 4H53M-49 30H49" stroke="#825d4e" strokeWidth="4"/>
    <path d="M-15 63V32a15 15 0 0 1 30 0V63Z" fill="#62463e"/>
    <path d="M54-8 68-17V53L54 63Z" fill="#714e43"/>
  </>;
  if (name === "Royal Tombs") return <>
    <path d="M-62 62V-14H62V62Z" fill="#d0aa87" stroke="#815c4f" strokeWidth="2"/>
    <path d="M-70-14 0-54 70-14Z" fill="#e0bb96" stroke="#805b4d" strokeWidth="2"/>
    <path d="M-40 62V12a40 40 0 0 1 80 0V62Z" fill="#684b40"/>
    <path d="M-51-12h13v20h-13zM38-12h13v20H38zM-62 62H68V72H-62Z" fill="#a77c66"/>
    <path d="M62-14 77-23V53L62 62Z" fill="#765247"/>
  </>;
  if (name === "Monastery") return <>
    <path d="M-76 57H77V69H-76Z" fill="#79584a"/><path d="M-66 55V-3H65V55Z" fill="#c9a485" stroke="#79584a" strokeWidth="2"/>
    <path d="M-75-3H75L0-62Z" fill="#e0bd99" stroke="#795a4d" strokeWidth="2"/>
    <path d="M-52 3H52V14H-52ZM-45 19H45V51H-45Z" fill="#a77d65"/>
    <path d="M-11 21H11V55H-11Z" fill="#5b4037"/><path d="M65-3 82-13V55L65 65Z" fill="#765247"/>
    <path d="M-48-66-17-88 0-77 17-88 48-66" fill="none" stroke="#8b6353" strokeWidth="8"/>
  </>;
  return <><path d="M-34 37 0 25 36 38 3 52Z" fill="#99725f"/><path d="M-34 37V9L0-3V25Z" fill="#c39d7d"/><path d="M0 25V-3L36 10V38Z" fill="#8a6254"/></>;
}

function JourneyLandscape({ selected, overview, fallback, mobile, onSelect }: {
  selected: number; overview: boolean; fallback: boolean; mobile: boolean; onSelect: (index: number) => void;
}) {
  const total = illustrativeJourney.length;
  const overviewPoints = illustrativeJourney.map((_, i) => ({
    x: total < 2 ? 670 : 245 + (i * 870) / (total - 1),
    y: total < 2 ? 304 : 395 - (i * 218) / (total - 1),
  }));
  const mobileOverviewPoints = illustrativeJourney.map((_, i) => ({
    x: 535 + Math.sin(i * 0.92) * 47,
    y: 132 + (i * 350) / Math.max(total - 1, 1),
  }));
  const laterStops = Math.max(total - 2, 1);
  const focusPoints = illustrativeJourney.map((_, i) => i === 0
    ? { x: 205, y: 420 }
    : i === 1
      ? { x: 535, y: 329 }
      : { x: 535 + ((i - 1) / laterStops) * 570, y: 329 - ((i - 1) / laterStops) * 139 });
  const points = mobile && overview ? mobileOverviewPoints : overview ? overviewPoints : focusPoints;
  const routeStart = mobile && overview ? ["522,48", "520,95"] : ["92,478", "157,449"];
  const route = [...routeStart, ...points.map((p) => `${p.x},${p.y + 27}`)].join(" ");
  const focusedPoint = points[selected];
  const viewBox = mobile && overview ? "360 20 340 520" : mobile && focusedPoint
    ? `${focusedPoint.x - 170} ${Math.max(0, focusedPoint.y - 324)} 340 500`
    : overview ? "0 0 1200 600" : "0 0 1200 560";
  return (
    <svg className="af-scene" viewBox={viewBox} preserveAspectRatio="xMidYMid slice" role="img"
      aria-label={`Conceptual oblique journey from Petra Visitor Center through access and ${total} illustrative selected visits`}>
      <defs>
        <linearGradient id="af-sky" x1="0" y1="0" x2=".95" y2="1"><stop stopColor="#e2c8a9"/><stop offset=".48" stopColor="#c99f82"/><stop offset="1" stopColor="#a97767"/></linearGradient>
        <linearGradient id="af-plate" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#d9b794"/><stop offset=".5" stopColor="#b58970"/><stop offset="1" stopColor="#805b50"/></linearGradient>
        <linearGradient id="af-route" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#ead5b5"/><stop offset=".5" stopColor="#f5e3c4"/><stop offset="1" stopColor="#dfbd92"/></linearGradient>
        <pattern id="af-strata" width="86" height="30" patternUnits="userSpaceOnUse"><path d="M-12 22Q16 8 48 17T98 8" fill="none" stroke="#63473e" strokeOpacity=".17" strokeWidth="1"/></pattern>
        <filter id="af-soft"><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      <rect width="1200" height="560" fill="url(#af-sky)"/>
      <circle cx="1000" cy="83" r="63" fill="#f8dfb7" opacity=".3"/>
      <path d="M0 246 104 177 173 193 250 109 323 147 406 78 472 133 565 64 641 128 735 66 814 142 897 86 980 151 1083 85 1200 138V560H0Z" fill="#967264" opacity=".4"/>
      <path d="M0 323 89 268 162 283 258 196 340 230 423 157 515 198 612 129 686 187 782 115 862 178 960 117 1047 174 1132 131 1200 167V560H0Z" fill="#a87d69" opacity=".63"/>
      <path d="M0 385Q111 320 226 346T442 305Q555 268 663 321T861 281Q986 238 1073 273T1200 244V560H0Z" fill="url(#af-plate)"/>
      <path d="M0 385Q111 320 226 346T442 305Q555 268 663 321T861 281Q986 238 1073 273T1200 244V560H0Z" fill="url(#af-strata)"/>
      <path d="M0 433Q130 375 280 403T518 352Q653 327 776 374T1012 326Q1104 306 1200 327V560H0Z" fill="#684c43" opacity=".3"/>
      <path d="M25 520Q175 445 320 470T569 420Q711 393 837 427T1085 359" fill="none" stroke="#4e3933" strokeWidth="24" opacity=".28"/>
      <path d="M26 512Q176 437 321 462T570 412Q712 385 838 419T1086 351" fill="none" stroke="#d2ae8d" strokeWidth="2" opacity=".42"/>
      <polyline points={route} fill="none" stroke="#60473d" strokeWidth="18" strokeLinecap="round" opacity=".28" filter="url(#af-soft)"/>
      <polyline points={route} fill="none" stroke="url(#af-route)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <polyline points={route} fill="none" stroke="#fff0d3" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" opacity=".19"/>
      <g transform={mobile && overview ? "translate(430 -430)" : undefined}>
        <path d="M91 475h38v17H91zM100 460h20v15h-20zM97 459l13-11 14 11z" fill="#dec19d" stroke="#77584b" strokeWidth="1"/>
        <ellipse cx="111" cy="496" rx="38" ry="7" fill="#523a32" opacity=".25"/>
      </g>
      <g className="af-access" transform={mobile && overview ? "translate(520 95)" : "translate(157 449)"}>
        <circle r="12" fill="#ead8bd" stroke="#8f6f5a" strokeWidth="1.5" strokeDasharray="3 3"/>
        <path d="M-5 0h10m-4-4 4 4-4 4" fill="none" stroke="#705247" strokeWidth="1.4"/>
      </g>
      {points.map((p, i) => {
        const stop = illustrativeJourney[i];
        const focused = selected === i;
        const isUnsupported = stop.representation === "Prototype marker";
        const showPlinth = isUnsupported || (focused && fallback);
        const density = Math.min(1, 6 / Math.max(total, 1));
        const size = overview ? (i === selected ? .96 : Math.max(.42, (.82 - i * .025) * density)) :
          focused ? (stop.name === "Treasury" ? 1.62 : 1.22) : .76 * density;
        const markerScale = mobile && overview ? Math.min(.35, .35 * 6 / Math.max(total, 1)) : size;
        return (
          <g key={stop.id} className={`af-landmark ${focused ? "is-selected" : ""}`} role="button" tabIndex={0}
            aria-label={`Select illustrative visit ${nLabel(i)} ${stop.name}${stop.representation === "Prototype marker" ? ", fallback plinth" : ", supported by an existing production landmark model"}`}
            onClick={() => onSelect(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(i); } }}
            transform={`translate(${p.x} ${p.y}) scale(${markerScale})`}>
            <ellipse cx="0" cy="74" rx={stop.name === "Treasury" && !showPlinth ? 102 : 80} ry="14" fill="#49352f" opacity=".38"/>
            {showPlinth ? <g className="af-plinth">
              <path d="M-43 42 0 27 43 43 3 60Z" fill="#98715f"/><path d="M-43 42V19L0 4V27Z" fill="#c39d7d"/><path d="M0 27V4L43 20V43Z" fill="#805b4e"/>
              <path d="M-35 18 0 6 35 19 1 32Z" fill="#dec19f"/><path d="M-36 44 0 32 36 44" fill="none" stroke="#6f5045" strokeWidth="1.5" opacity=".6"/>
            </g> : <g className="af-architecture"><LandmarkStudy name={stop.name}/></g>}
            <circle className="af-marker" cx="0" cy={showPlinth ? -48 : stop.name === "Treasury" ? -151 : -105} r={focused ? 17 : 14}/>
            <text className="af-marker-text" x="0" y={showPlinth ? -44 : stop.name === "Treasury" ? -147 : -101} textAnchor="middle">{nLabel(i)}</text>
          </g>
        );
      })}
      <g transform={mobile && overview ? "translate(535 505)" : "translate(1140 183)"}><circle r="7" fill="#f0ddbd" stroke="#79574c" strokeWidth="2"/></g>
    </svg>
  );
}

export function JourneyPathExperience({ mode }: { mode: Mode }) {
  const mobile = mode === "mobile";
  const [selected, setSelected] = useState(mode === "opening" || mode === "preparing" ? -1 : 1);
  const [overview, setOverview] = useState(mode === "overview");
  const [playing, setPlaying] = useState(mode === "playing");
  const [preparing, setPreparing] = useState(mode === "preparing");
  const [fallback, setFallback] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const count = illustrativeJourney.length;
  const current = illustrativeJourney[selected] ?? null;
  const previous = selected > 0 ? illustrativeJourney[selected - 1] : null;
  const next = illustrativeJourney[selected + 1] ?? null;
  const opening = selected < 0;
  const focusVisit = (index: number) => {
    setSelected(index); setPlaying(false); setOverview(false); setPreparing(false); setFallback(false);
  };
  const advance = () => {
    setPreparing(false); setPlaying(false); setOverview(false); setFallback(false);
    setSelected((index) => index < 0 ? 0 : Math.min(index + 1, count - 1));
  };
  const goPrevious = () => {
    setPreparing(false); setPlaying(false); setOverview(false); setFallback(false);
    setSelected((index) => Math.max(-1, index - 1));
  };
  const beginPlayback = () => {
    setPreparing(false); setOverview(false);
    if (selected >= count - 1) setSelected(-1);
    setPlaying(true);
  };
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (selected >= count - 1) setPlaying(false);
      else setSelected((index) => index < 0 ? 0 : index + 1);
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [playing, selected, count]);
  useEffect(() => {
    const currentStep = railRef.current?.querySelector<HTMLElement>('[aria-current="step"]');
    currentStep?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [selected]);
  const isSupported = current?.representation === "Existing landmark asset";
  const activeMode = preparing ? "af-preparing" : overview ? "af-overview" : playing ? "af-playing" : opening ? "af-opening" : "af-selected";
  const modeTitle = preparing ? "Preparing your journey." : playing ? (selected < 0 ? "Leaving the entry." : `Moving toward ${next?.name ?? "journey end"}.`) :
    overview ? "The route, all at once." : selected < 0 ? "A path through Petra." : `${current?.name ?? "Petra"} in focus.`;
  return (
    <main className={`athar-final ${mobile ? "af-mobile" : ""} ${activeMode}`}>
      <header className="af-header">
        <div className="af-brand"><span className="af-mark" aria-hidden="true"><i/><i/><i/></span>ATHAR</div>
        <div className="af-edition"><span>PETRA</span><i/><span>YOUR JOURNEY</span></div>
        <button className="af-back" type="button" onClick={() => { setSelected(-1); setPlaying(false); setOverview(false); setPreparing(false); setFallback(false); }}>‹ <span>Journey result</span></button>
      </header>
      <section className="af-titlebar">
        <div><p className="af-kicker">{preparing ? "PREPARING YOUR 3D JOURNEY" : playing ? "JOURNEY IN MOTION" : overview ? "COMPLETE ROUTE OVERVIEW" : "THE SAME JOURNEY, NOW IN SPACE"}</p>
          <h1>{modeTitle.split(" ").slice(0, -1).join(" ")} <em>{modeTitle.split(" ").slice(-1)}</em></h1></div>
        <div className="af-title-meta"><b>{numberLabel(count)} selected visits</b>From {entryName}, through access, and onward through this ordered illustrative journey.</div>
      </section>
      <section className="af-stage-wrap" aria-label="Conceptual 3D route scene">
        <div className="af-stage">
          <JourneyLandscape selected={selected} overview={overview} fallback={fallback} mobile={mobile} onSelect={focusVisit}/>
          <div className="af-scene-shade"/>
          <div className="af-caption">PETRA · ROUTE STUDY / {overview ? "FULL SEQUENCE" : selected < 0 ? "ENTRY POINT" : `VISIT ${nLabel(selected)}`}</div>
          <div className="af-scale">CONCEPTUAL LANDSCAPE · NOT TO SCALE</div>
          {selected < 0 ? <div className="af-entry-focus">
            <small>ENTRY · UNNUMBERED</small><h2>{entryName}</h2><p>ACCESS / TRANSIT · unnumbered <span aria-hidden="true">→</span> {count ? `${nLabel(0)} ${illustrativeJourney[0]?.name}` : "Your selected visits"}</p>
          </div> : current ? <div className="af-focus" aria-live="polite">
            <div className="af-focus-overline"><span>ILLUSTRATIVE VISIT</span><span>{nLabel(selected)} / {numberLabel(count)}</span></div>
            <h2><small>{nLabel(selected)}</small>{current.name}</h2>
            {fallback ? <p>Honest visit plinth · no detailed model shown.</p> :
              isSupported ? <p><span className="af-desktop-asset-detail">Production: existing {current.name} GLB · design placeholder shown here.</span><span className="af-mobile-asset-detail">Production GLB · design placeholder</span></p> :
                <p>Real illustrative visit · no detailed model available.</p>}
            {isSupported && <div className="af-focus-actions"><button type="button" onClick={() => setFallback(!fallback)}>{fallback ? "Show landmark study" : "Preview fallback"}</button><button className="af-heritage" type="button" disabled aria-disabled="true">Heritage entry unavailable</button></div>}
            {isSupported && <p className="af-heritage-note">Not supplied in this design study.</p>}
            {previous && <p className="af-open-note">Before this · {nLabel(selected - 1)} {previous.name}{next ? `  /  Next · ${nLabel(selected + 1)} ${next.name}` : "  /  End of journey"}</p>}
          </div> : null}
          <div className="af-scene-controls">
            <button type="button" onClick={() => { setOverview(!overview); setPlaying(false); setPreparing(false); }} aria-pressed={overview}>Overview</button>
            {selected >= 0 && <button type="button" onClick={() => { setOverview(false); setPlaying(false); setPreparing(false); }} aria-pressed={!overview}>Focus stop</button>}
          </div>
          {playing && <div className="af-motion-tag" aria-live="polite"><i/><b>{selected < 0 ? "MOVING FROM ENTRY" : `MOVING TOWARD ${next ? nLabel(selected + 1) : "JOURNEY END"}`}</b><i/></div>}
          {preparing && <div className="af-prep-card">
            <p className="af-kicker">ATHAR · PETRA</p><h2>Preparing your journey</h2>
            <p>Tracing the route from the visitor center to your selected visits.</p>
            <div className="af-trace" aria-label="Journey trace from entry to visits"><i/><i/><i/><i/><i/></div>
            <button type="button" onClick={() => { setPreparing(false); setSelected(-1); }}>Reveal the journey <span aria-hidden="true">→</span></button>
          </div>}
          {preparing && <div className="af-prep-caption">ENTRY <span>—</span> ACCESS <span>—</span> SELECTED VISITS</div>}
        </div>
      </section>
      <section className="af-rail" aria-label="Ordered journey progression">
        <div className="af-rail-head"><span>THE ROUTE · {numberLabel(count)} VISITS</span><span>{selected < 0 ? "AT THE ENTRY" : `VISIT ${nLabel(selected)} OF ${numberLabel(count)}`}</span></div>
        <div className="af-rail-track" ref={railRef}>
          <button type="button" className="af-entry-step" onClick={() => { setSelected(-1); setPlaying(false); setOverview(false); setPreparing(false); setFallback(false); }} aria-current={selected < 0 ? "step" : undefined} aria-label={`Entry, ${entryName}, unnumbered`}><i/><span>ENTRY · UNNUMBERED<b>{entryName}</b></span></button>
          <span className="af-access-step"><i/>ACCESS / TRANSIT</span>
          {illustrativeJourney.map((stop, i) => <button key={stop.id} className={`af-stop-step ${i < selected ? "is-passed" : ""}`} type="button" onClick={() => focusVisit(i)} aria-current={selected === i ? "step" : undefined} aria-label={`Select illustrative visit ${numberLabel(stop.order)} ${stop.name}`}>
            <i>{numberLabel(stop.order)}</i><span>{stop.name}{stop.representation === "Prototype marker" ? " · illustrative" : ""}</span>
          </button>)}
          <span className="af-end">END</span>
        </div>
        <div className="af-legend"><span>Entry</span><span>Access / transit</span><span>Selected visit</span><strong>Illustrative visits; production selection determines numbering. Traversal alone never numbers the Siq.</strong></div>
      </section>
      <footer className="af-footer">
        <div className="af-disclosures">
          <b className="af-asset-disclosure">Design placeholders shown · production retains existing GLBs</b>
          <span className="af-desktop-note">Conceptual order and relationships, not turn-by-turn navigation.</span>
          <span className="af-mobile-note">Conceptual route · illustrative visits</span>
          <details className="af-local-notes">
            <summary>Journey notes</summary>
            <p>Visit numbering follows selected stops, not traversal. No heritage interpretation is supplied in this study.</p>
            <p>Existing supported models: {supportedNames.join(" · ")}</p>
          </details>
        </div>
        <div className="af-playback">
          {playing ? <button className="af-play" type="button" onClick={() => setPlaying(false)} aria-label="Pause journey">{mobile ? "Pause" : "Pause journey"} <b>Ⅱ</b></button> :
            <button className="af-play" type="button" onClick={beginPlayback} aria-label={selected < 0 ? "Play journey from entry" : selected >= count - 1 ? "Replay journey from entry" : "Resume journey"}>
              {mobile ? selected < 0 ? "Play" : selected >= count - 1 ? "Replay" : "Resume" : selected < 0 ? "Play journey" : selected >= count - 1 ? "Replay journey" : "Resume journey"} <b>▶</b>
            </button>}
          <button className="af-secondary" type="button" onClick={goPrevious} disabled={selected < 0} aria-label="Previous visit or entry">Previous</button>
          <button className="af-secondary" type="button" onClick={advance} disabled={selected >= count - 1} aria-label="Next visit">Next</button>
          <button className="af-secondary af-footer-overview" type="button" onClick={() => { setOverview(!overview); setPlaying(false); setPreparing(false); }}>{overview ? "Focus" : "Overview"}</button>
        </div>
      </footer>
    </main>
  );
}
