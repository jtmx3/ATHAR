import { useEffect, useState } from "react";
import { illustrativeJourney, entryName, numberLabel, sceneDisclosure, spatialDisclosure } from "../_shared";
import "./_group.css";

type Mode = "opening" | "selected" | "overview" | "mobile";
const visitNumber = (index: number) => numberLabel(illustrativeJourney[index]?.order ?? index + 1);

function RouteScene({ selected, onSelect }: { selected: number; onSelect: (n: number) => void }) {
  return (
    <svg className="b3-scene-art" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Elevated conceptual route composition linking Petra Visitor Center to ${illustrativeJourney.length} selected journey visits`}>
      <defs>
        <linearGradient id="b3-sky" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#d9c1aa" /><stop offset=".46" stopColor="#caa88c" /><stop offset="1" stopColor="#b78570" />
        </linearGradient>
        <linearGradient id="b3-ground" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#c8a58b" /><stop offset=".55" stopColor="#ad806d" /><stop offset="1" stopColor="#805d53" />
        </linearGradient>
        <linearGradient id="b3-face" x1="0" y1="0" x2="1" y2=".4">
          <stop stopColor="#d9b99b" /><stop offset=".55" stopColor="#a97764" /><stop offset="1" stopColor="#875d52" />
        </linearGradient>
        <linearGradient id="b3-route" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#ead8bb" /><stop offset=".52" stopColor="#f6e3c1" /><stop offset="1" stopColor="#efd0a1" />
        </linearGradient>
        <pattern id="b3-strata" width="78" height="30" patternUnits="userSpaceOnUse">
          <path d="M-10 23 Q18 11 43 18 T90 10" fill="none" stroke="#684c45" strokeOpacity=".15" strokeWidth="1" />
        </pattern>
        <filter id="b3-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>
      <rect width="1200" height="560" fill="url(#b3-sky)" />
      <circle cx="930" cy="89" r="47" fill="#f1d6b3" opacity=".32" />
      <path d="M0 232 94 164 153 180 226 91 290 130 360 75 431 124 508 57 574 111 658 52 735 124 816 71 897 148 988 70 1061 127 1132 88 1200 119V560H0Z" fill="#9c7467" opacity=".48" />
      <path d="M0 318 87 255 161 269 253 185 331 216 424 141 506 180 590 125 667 172 759 104 854 169 945 111 1043 170 1120 121 1200 163V560H0Z" fill="#ae8270" opacity=".68" />
      <path d="M0 375 Q92 309 204 338 T403 294 Q501 263 590 318 T771 286 Q881 237 971 281 T1200 240V560H0Z" fill="url(#b3-ground)" />
      <path d="M0 375 Q92 309 204 338 T403 294 Q501 263 590 318 T771 286 Q881 237 971 281 T1200 240V560H0Z" fill="url(#b3-strata)" />
      <path d="M0 425 Q153 363 279 395 T505 347 Q631 327 757 373 T981 334 Q1092 314 1200 337V560H0Z" fill="#76584e" opacity=".33" />
      <path d="M0 392Q125 328 238 360T456 317Q569 284 692 329T916 291Q1060 251 1200 277" fill="none" stroke="#5f473e" strokeOpacity=".21" strokeWidth="18" />
      <path d="M0 385Q125 321 238 353T456 310Q569 277 692 322T916 284Q1060 244 1200 270" fill="none" stroke="#ddbc9b" strokeOpacity=".46" strokeWidth="2" />
      <path d="M5 446Q126 390 261 417T488 375Q628 345 745 390T960 354Q1074 323 1198 347" fill="none" stroke="#503d37" strokeOpacity=".24" strokeWidth="12" />
      <path d="M6 441Q127 385 262 412T489 370Q629 340 746 385T961 349Q1075 318 1198 342" fill="none" stroke="#d4ad8b" strokeOpacity=".34" strokeWidth="1.4" />
      <path d="M29 519Q176 452 324 473T573 422Q704 397 838 431T1087 365" fill="none" stroke="#4c3934" strokeOpacity=".24" strokeWidth="21" />
      <path d="M31 512Q178 445 326 466T575 415Q706 390 840 424T1089 358" fill="none" stroke="#d2aa88" strokeOpacity=".28" strokeWidth="1.6" />
      <path d="M40 493 Q183 411 308 425 T554 365 Q706 337 826 372 T1050 290 Q1123 254 1175 239" fill="none" stroke="#634940" strokeWidth="24" opacity=".17" filter="url(#b3-shadow)" />
      <path d="M40 493 Q183 411 308 425 T554 365 Q706 337 826 372 T1050 290 Q1123 254 1175 239" fill="none" stroke="#795d52" strokeWidth="2" strokeDasharray="3 12" opacity=".42" />
      <path className="b3-route-thread" d="M50 480 Q177 437 252 400 T417 339 Q504 295 577 310 T748 321 Q824 304 878 272 T1027 237 Q1109 214 1160 181" fill="none" stroke="url(#b3-route)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M50 480 Q177 437 252 400 T417 339 Q504 295 577 310 T748 321 Q824 304 878 272 T1027 237 Q1109 214 1160 181" fill="none" stroke="#fff0d1" strokeOpacity=".34" strokeWidth="12" strokeLinecap="round" />
      <g className="b3-entry-landmark">
        <path d="M41 465h45v22H41z" fill="#78584c" /><path d="M49 447h29v18H49z" fill="#d6b797" />
        <path d="M46 446 63 433l18 13Z" fill="#8c6658" /><path d="M57 453h6v12h-6z" fill="#735348" />
      </g>
      <g className={`b3-landmark b3-fallback ${selected === 0 ? "is-selected" : ""}`} role="button" tabIndex={0} aria-label={`Select ${visitNumber(0)} Siq, prototype marker`} onClick={() => onSelect(0)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(0)} transform="translate(325 342)">
        <ellipse cx="0" cy="47" rx="40" ry="11" fill="#5a4038" opacity=".28" />
        <path d="M-33 36 0 24 35 37 3 50Z" fill="#98715f" /><path d="M-33 36v-16L0 8v16Z" fill="#bd9879" /><path d="M0 24V8l35 13v16Z" fill="#8e6758" />
        <path d="M-14 18v-23L0-15 14-5v23L0 12Z" fill="#d1ad8c" /><path d="M-14-5 0-17 14-5 0 2Z" fill="#eccaa4" />
        <circle className="b3-marker-ring" cx="0" cy="-30" r="14" /><text x="0" y="-26" textAnchor="middle">{visitNumber(0)}</text>
      </g>
      <g className={`b3-landmark b3-proxy b3-treasury ${selected === 1 ? "is-selected" : ""}`} role="button" tabIndex={0} aria-label={`Select ${visitNumber(1)} Treasury, existing-landmark composition proxy`} onClick={() => onSelect(1)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(1)} transform="translate(512 290)">
        <ellipse cx="4" cy="84" rx="105" ry="18" fill="#4c3631" opacity=".36" />
        <path d="M76-42 96-52 96 70 76 82Z" fill="#754f45" opacity=".86" />
        <path d="M-84-40 76-40 96-52-64-52Z" fill="#e0bd99" opacity=".76" />
        <path d="M-84-40 76-40 76 70-84 70Z" fill="url(#b3-face)" stroke="#765247" strokeWidth="2" />
        <path d="M-91 70 77 70 97 59 97 72 78 84-91 84Z" fill="#79584c" />
        <path d="M-76 64V-4H76V64Z" fill="#c9a383" stroke="#805b4c" strokeWidth="1.5" />
        <path d="M-82-5H82L0-61Z" fill="#d7b18e" stroke="#805a4d" strokeWidth="2" />
        <path d="M-72-4H72V7H-72Z" fill="#805a4d" />
        <path d="M-62 8H62V58H-62Z" fill="#b78b6e" />
        <path d="M-11 15H11V58H-11Z" fill="#543a33" />
        <path d="M-68 57H68V64H-68Z" fill="#78564a" />
        <g className="b3-portico-columns" fill="#e0bd98" stroke="#815d4f" strokeWidth="1">
          <path d="M-61 9H-54V57H-61ZM-40 9H-33V57H-40ZM-19 9H-12V57H-19ZM12 9H19V57H12ZM33 9H40V57H33ZM54 9H61V57H54Z" />
          <path d="M-64 6H-51V10H-64ZM-43 6H-30V10H-43ZM-22 6H-9V10H-22ZM9 6H22V10H9ZM30 6H43V10H30ZM51 6H64V10H51Z" />
          <path d="M-64 56H-51V60H-64ZM-43 56H-30V60H-43ZM-22 56H-9V60H-22ZM9 56H22V60H9ZM30 56H43V60H30ZM51 56H64V60H51Z" />
        </g>
        <path d="M-52-70-22-91-13-79M52-70 22-91 13-79" fill="none" stroke="#8b6353" strokeWidth="8" strokeLinejoin="miter" />
        <path d="M-23-88V-103Q0-124 23-103V-88Z" fill="#c79f7e" stroke="#795548" strokeWidth="2" />
        <path d="M-27-88H27V-81H-27Z" fill="#815b4c" />
        <path d="M-17-102V-89M-6-108V-89M6-108V-89M17-102V-89" stroke="#805b4c" strokeWidth="3" />
        <path d="M0-127 13-115 8-112 0-119-8-112-13-115Z" fill="#e0bd99" stroke="#805a4d" strokeWidth="1.5" />
        <path d="M-9-110Q0-107 9-110L6-104H-6Z" fill="#b78768" />
        <circle className="b3-marker-ring" cx="0" cy="-153" r="18" /><text x="0" y="-149" textAnchor="middle">{visitNumber(1)}</text>
      </g>
      <g className={`b3-landmark b3-proxy b3-theatre ${selected === 2 ? "is-selected" : ""}`} role="button" tabIndex={0} aria-label={`Select ${visitNumber(2)} Theatre, existing-landmark composition proxy`} onClick={() => onSelect(2)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(2)} transform="translate(700 309)">
        <ellipse cx="0" cy="62" rx="79" ry="13" fill="#523b35" opacity=".28" />
        <path d="M-69 33a70 70 0 0 1 138 0v29H-69Z" fill="#c9a485" stroke="#835d50" strokeWidth="2" />
        <path d="M-54 34a55 55 0 0 1 108 0" fill="none" stroke="#8c6354" strokeWidth="4" />
        <path d="M-43 36a44 44 0 0 1 86 0M-31 39a32 32 0 0 1 62 0" fill="none" stroke="#80594e" strokeWidth="3" />
        <path d="M-69 53H69v10H-69z" fill="#79574b" /><path d="M-11 62V40h22v22Z" fill="#65493f" />
        <circle className="b3-marker-ring" cx="0" cy="-1" r="17" /><text x="0" y="3" textAnchor="middle">{visitNumber(2)}</text>
      </g>
      <g className={`b3-landmark b3-proxy b3-temple ${selected === 3 ? "is-selected" : ""}`} role="button" tabIndex={0} aria-label={`Select ${visitNumber(3)} Great Temple, existing-landmark composition proxy`} onClick={() => onSelect(3)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(3)} transform="translate(852 259)">
        <ellipse cx="0" cy="61" rx="61" ry="11" fill="#523b35" opacity=".26" />
        <path d="M-56 47h112v15H-56zM-51 17h102v30H-51z" fill="#c5a083" stroke="#835e50" strokeWidth="2" />
        <path d="M-63 17 0-9 63 17Z" fill="#dfbf9b" stroke="#805e50" strokeWidth="2" />
        <path d="M-39 20v26M-13 20v26M13 20v26M39 20v26" stroke="#79574b" strokeWidth="8" />
        <path d="M-58 48h116v6H-58z" fill="#79574b" />
        <circle className="b3-marker-ring" cx="0" cy="-28" r="17" /><text x="0" y="-24" textAnchor="middle">{visitNumber(3)}</text>
      </g>
      <g className={`b3-landmark b3-proxy b3-qasr ${selected === 4 ? "is-selected" : ""}`} role="button" tabIndex={0} aria-label={`Select ${visitNumber(4)} Qasr al-Bint, existing-landmark composition proxy`} onClick={() => onSelect(4)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(4)} transform="translate(1004 220)">
        <ellipse cx="0" cy="63" rx="59" ry="11" fill="#523b35" opacity=".25" />
        <path d="M-53 59V-2l15-17v-15h76v15L53-2v61Z" fill="#c29b7a" stroke="#805a4d" strokeWidth="2" />
        <path d="M-38-19h76M-53 6h106M-48 31h96" stroke="#825d4e" strokeWidth="3" />
        <path d="M-14 59V31a14 14 0 0 1 28 0v28Z" fill="#62463e" />
        <circle className="b3-marker-ring" cx="0" cy="-58" r="17" /><text x="0" y="-54" textAnchor="middle">{visitNumber(4)}</text>
      </g>
      <g className={`b3-landmark b3-proxy b3-tombs ${selected === 5 ? "is-selected" : ""}`} role="button" tabIndex={0} aria-label={`Select ${visitNumber(5)} Royal Tombs, existing landmark composition proxy`} onClick={() => onSelect(5)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(5)} transform="translate(1135 167)">
        <ellipse cx="0" cy="64" rx="65" ry="12" fill="#523b35" opacity=".26" />
        <path d="M-59 58V-11h118v69Z" fill="#d0aa87" stroke="#815c4f" strokeWidth="2" />
        <path d="M-67-11 0-49 67-11Z" fill="#e0bb96" stroke="#805b4d" strokeWidth="2" />
        <path d="M-37 58V13a37 37 0 0 1 74 0v45Z" fill="#684b40" />
        <path d="M-48-9h12v17h-12zM36-9h12v17H36z" fill="#a77c66" />
        <circle className="b3-marker-ring" cx="0" cy="-75" r="17" /><text x="0" y="-71" textAnchor="middle">{visitNumber(5)}</text>
      </g>
      <g className="b3-access-node">
        <circle cx="159" cy="432" r="16" fill="#dfc4a5" stroke="#8d6c59" strokeDasharray="3 3" strokeWidth="1.5" />
        <path d="M151 432h16m-6-6 6 6-6 6" fill="none" stroke="#75564a" strokeWidth="1.5" />
      </g>
      <g className={`b3-destination ${selected < 0 ? "is-selected" : ""}`} transform="translate(1170 181)">
        <circle r="8" fill="#f0ddbd" stroke="#79574c" strokeWidth="2" />
      </g>
      <g className="b3-scene-caption">
        <text x="30" y="35">PETRA · SPATIAL JOURNEY STUDY</text>
        <text x="30" y="54">A CONTINUOUS TRACE THROUGH {illustrativeJourney.length} SELECTED VISITS</text>
      </g>
    </svg>
  );
}

export function JourneyPathExperience({ mode }: { mode: Mode }) {
  const mobile = mode === "mobile";
  const totalVisits = illustrativeJourney.length;
  const totalLabel = numberLabel(totalVisits);
  const [selected, setSelected] = useState(mode === "opening" ? -1 : Math.min(1, illustrativeJourney.length - 1));
  const [overview, setOverview] = useState(mode === "overview");
  const [playing, setPlaying] = useState(false);
  const [revealed, setRevealed] = useState(mode !== "opening");
  const current = illustrativeJourney[selected] ?? null;
  const next = illustrativeJourney[selected < 0 ? 0 : selected + 1] ?? null;
  const previous = selected > 0 ? illustrativeJourney[selected - 1] : null;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (selected >= illustrativeJourney.length - 1) {
        setPlaying(false);
      } else {
        setSelected((index) => index < 0 ? 0 : index + 1);
      }
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [playing, selected]);

  function advance() {
    setRevealed(true);
    setOverview(false);
    setSelected((currentIndex) => currentIndex < 0 ? 0 : (currentIndex + 1) % illustrativeJourney.length);
  }

  function selectStop(index: number) {
    setRevealed(true);
    setSelected(index);
    setOverview(false);
    setPlaying(false);
  }

  return (
    <main className={`b3-root ${mobile ? "b3-mobile" : ""} ${mode === "opening" ? "b3-opening" : ""} ${mode === "overview" ? "b3-overview" : ""}`}>
      <header className="b3-header">
        <div className="b3-brand"><span className="b3-mark" aria-hidden="true"><i /><i /><i /></span><span>ATHAR</span></div>
        <div className="b3-header-center"><span>PETRA</span><i /> <span>YOUR JOURNEY</span></div>
        <button type="button" className="b3-back" onClick={() => setOverview(false)}>‹ <span>Journey result</span></button>
      </header>
      <section className="b3-intro">
        <div>
          <p className="b3-kicker"><span /> THE SAME JOURNEY, IN SPACE</p>
          <h1>{mode === "opening" && !revealed ? <>A path through<br /><em>Petra.</em></> : <>Your Petra<br /><em>journey.</em></>}</h1>
        </div>
        <div className="b3-intro-note">
          <span className="b3-route-count">{totalLabel} <i>SELECTED VISITS</i></span>
          <p>One ordered journey. From the visitor center, through access, and onward through {totalVisits} selected visits.</p>
          <div className="b3-origin"><span className="b3-origin-dot" /> STARTING POINT <b>{entryName}</b></div>
        </div>
      </section>

      <section className="b3-stage" aria-label="Conceptual 3D journey composition">
        <div className="b3-landscape">
          <div className="b3-stage-veil" />
          <RouteScene selected={selected} onSelect={selectStop} />
          <div className="b3-height-mark" aria-hidden="true"><span>ENTRY</span><i /><span>VISITS</span><i /><span>CONTINUATION</span></div>
          {selected < 0 ? (
            <div className="b3-entry-card">
              <small>JOURNEY BEGINS HERE</small><h2>{entryName}</h2><p>Entry · unnumbered</p>
              <div className="b3-entry-link"><span>ACCESS</span><i /> <span>{visitNumber(0)} · SIQ</span></div>
              <button type="button" onClick={advance}>Reveal the first visit <b>→</b></button>
            </div>
          ) : current ? (
          <div className="b3-selected-card" aria-live="polite">
              <div className="b3-card-overline"><span>SELECTED VISIT</span><span>{numberLabel(current.order)} / {totalLabel}</span></div>
              <h2><i>{numberLabel(current.order)}</i>{current.name}</h2>
              <p>{current.representation === "Prototype marker" ? "Prototype marker · abstract plinth" : "Existing-landmark composition proxy"}</p>
              <div className="b3-card-rule" />
              <div className="b3-next-label">NEXT IN THIS JOURNEY</div>
              <div className="b3-next-name">{next ? <><span>{numberLabel(next.order)}</span>{next.name}</> : <span>End of selected visits</span>}</div>
            </div>
          ) : null}
          {selected >= 0 && previous && <div className="b3-previous-cue"><small>PREVIOUS</small><span>{numberLabel(previous.order)} · {previous.name}</span></div>}
          <div className="b3-scene-controls">
            <button className={overview ? "active" : ""} type="button" onClick={() => setOverview(!overview)} aria-pressed={overview}>Overview</button>
            {selected >= 0 && <button type="button" onClick={() => selectStop(selected)}>Focus stop</button>}
          </div>
          <div className="b3-scale-label">SCHEMATIC LANDSCAPE · NOT TO SCALE</div>
        </div>
      </section>

      <section className={`b3-journey-rail ${overview ? "is-overview" : ""}`} aria-label="Journey progression">
        <div className="b3-rail-heading"><span>THE ROUTE</span><span className="b3-rail-state">{mobile ? `SWIPE → ALL ${totalLabel} VISITS` : selected < 0 ? "AT THE ENTRY" : `${numberLabel(selected + 1)} OF ${totalLabel} VISITS`}</span></div>
        <div className="b3-rail-track">
          <button className={`b3-entry-step ${selected < 0 ? "selected" : ""}`} type="button" onClick={() => { setSelected(-1); setRevealed(false); setPlaying(false); }} aria-label={`Journey entry: ${entryName}`}>
            <i /><span>ENTRY</span><b>{mobile ? "Visitor Center" : entryName}</b>
          </button>
          <div className="b3-access-step"><i /><span>ACCESS</span></div>
          {illustrativeJourney.map((stop, index) => (
            <button key={stop.id} type="button" className={`b3-stop-step ${selected === index ? "selected" : ""} ${index < selected ? "passed" : ""}`} onClick={() => selectStop(index)} aria-current={selected === index ? "step" : undefined} aria-label={`Select visit ${numberLabel(stop.order)} ${stop.name}`}>
              <i>{numberLabel(stop.order)}</i><span>{mobile ? stop.name : stop.name}</span>
            </button>
          ))}
          <span className="b3-overflow-mark" aria-label={`End of ${totalVisits} selected visits`}>END</span>
        </div>
        <div className="b3-rail-legend"><span><i className="b3-legend-entry" /> Entry</span><span><i className="b3-legend-access" /> Access</span><span><i className="b3-legend-visit" /> Selected visit</span><span className="b3-rail-illustrative">Illustrative selected visits</span></div>
      </section>

      <footer className="b3-footer">
        <div className="b3-scene-disclosure"><span className="b3-disclosure-mark">i</span><span>{sceneDisclosure}</span></div>
        <div className="b3-disclosure-copy">{spatialDisclosure}</div>
        <div className="b3-study-meta"><b>Illustrative journey · design study</b><span>Heritage interpretation is not available in this study.</span><span className="b3-mobile-note">{spatialDisclosure}</span></div>
        <div className="b3-playback">
          <button type="button" className="b3-play" onClick={() => {
            setRevealed(true);
            setOverview(false);
            if (!playing && selected >= illustrativeJourney.length - 1) setSelected(-1);
            setPlaying(!playing);
          }}>{playing ? "Pause journey" : selected < 0 ? "Play journey" : "Resume journey"} <b>{playing ? "Ⅱ" : "▶"}</b></button>
          <button type="button" className="b3-next-button" onClick={advance} aria-label="Go to next visit">Next <b>→</b></button>
        </div>
      </footer>
    </main>
  );
}
