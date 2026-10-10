import { useEffect, useState } from "react";
import { entryName, illustrativeJourney, numberLabel, sceneDisclosure, spatialDisclosure } from "../_shared";
import "./_group.css";

type Mode = "opening" | "selected" | "overview" | "mobile";
type LandmarkKind = "treasury" | "theatre" | "temple" | "qasr" | "tombs" | "siq" | "entry";

function landmarkKind(index: number): LandmarkKind {
  if (index < 0) return "entry";
  return (["siq", "treasury", "theatre", "temple", "qasr", "tombs"] as LandmarkKind[])[index];
}
const visitCount = illustrativeJourney.length;
const visitCountLabel = numberLabel(visitCount);

function Architecture({ kind }: { kind: LandmarkKind }) {
  if (kind === "entry") return <g className="c-architecture">
    <path className="c-arch-shadow" d="M345 468V302h105v-48h76v48h105v166z" />
    <path className="c-arch-stone" d="M345 468V302h105v-48h76v48h105v166z" />
    <path className="c-arch-detail" d="M363 468V322h76v-48h97v48h77v146M457 318h63v150M345 302l53-47 52 47M526 302l49-47 53 47" />
    <path className="c-arch-cut" d="M463 468v-77q25-48 50 0v77z" />
  </g>;
  if (kind === "siq") return <g className="c-architecture">
    <path className="rock" d="M220 475 257 254l66-108 54 92 6 237zM827 475 792 219l-76-125-70 151-7 230z" />
    <path className="c-rock-line" d="M267 276q31-18 71-8m-79 41q36-14 69 0m421-39q42-14 69 9m-66 27q29-15 63 1" />
    <path className="c-arch-stone" d="M440 420v-54q34-70 68 0v54z" />
    <path className="c-arch-detail" d="M451 420v-50q23-47 46 0v50" />
  </g>;
  if (kind === "treasury") return <g className="c-architecture">
    {/* A dimensional Treasury composition proxy: two-storey relief, not a reconstruction. */}
    <path className="c-arch-shadow" d="M323 468V293l28-17V196l66-25 34 26q49-34 98 0l34-26 66 25v80l28 17v175z" transform="translate(35 26)" />
    <path className="c-arch-stone" d="M323 468V293l28-17V196l66-25 34 26q49-34 98 0l34-26 66 25v80l28 17v175z" />
    <path className="c-arch-shadow" d="M647 277 677 294v174h-30z" />
    <path className="c-arch-detail" d="M340 455V301h320V294M359 296v-91l58-22 30 22m106 0 30-22 58 22v91" />
    {/* Upper storey: a circular tholos and urn, flanked by broken pediments. */}
    <path className="c-arch-stone" d="m350 273 72-45 27 0-24 24-25-8-50 33zm300 0-72-45-27 0 24 24 25-8 50 33z" />
    <path className="c-arch-detail" d="m350 273 72-45 27 0m200 45-72-45-27 0M427 239l-13 27h37m122-27 13 27h-37" />
    <path className="c-arch-shadow" d="M454 250q46-72 92 0v18h-92z" />
    <path className="c-arch-stone" d="M458 250q42-66 84 0v18h-84z" />
    <path className="c-arch-detail" d="M463 251q37-57 74 0M466 266v-14m20 14v-37m28 37v-37m20 37v-14M478 223q22-13 44 0" />
    <path className="c-arch-stone" d="M493 215q7-15 14-25l-3-9h12l-3 9q8 10 13 25q-16 8-33 0z" />
    <path className="c-arch-detail" d="M496 215h25M503 181v-9h7v9" />
    {/* Six straight lower columns, broad triangular portico pediment and rectangular door. */}
    <path className="c-arch-shadow" d="m332 301 168-65 168 65H332z" transform="translate(12 11)" />
    <path className="c-arch-stone" d="m322 295 178-72 178 72H322z" />
    <path className="c-arch-detail" d="m322 295 178-72 178 72M322 301h356" />
    <path className="c-arch-stone" d="M341 303h15v146h-15zm57 0h15v146h-15zm57 0h15v146h-15zm74 0h15v146h-15zm57 0h15v146h-15zm57 0h15v146h-15z" />
    <path className="c-arch-detail" d="M338 312h21m-21 128h21m36-128h21m-21 128h21m36-128h21m-21 128h21m51-128h21m-21 128h21m36-128h21m-21 128h21m36-128h21m-21 128h21M336 303h25m32 0h25m32 0h25m48 0h25m32 0h25m32 0h25" />
    <path className="c-arch-cut" d="M468 449v-79h64v79z" />
    <path className="c-arch-detail" d="M462 449v-86h76v86M476 374h48v75h-48z" />
  </g>;
  if (kind === "theatre") return <g className="c-architecture">
    <path className="c-arch-stone" d="M358 441q142-195 284 0z" />
    <path className="c-arch-shadow" d="M385 441q115-156 230 0z" />
    <path className="c-arch-detail" d="M358 441q142-195 284 0M382 441q118-160 236 0M409 441q91-122 182 0M440 441q60-80 120 0M462 441q38-48 76 0M359 424h279M379 399h239M402 374h193M430 350h137M465 329h68M445 408v15m28-43v27m34-58v37m32-37v37m32 36v27m27-44v14" />
    <path className="c-arch-cut" d="M466 441v-38q34-49 68 0v38z" />
  </g>;
  if (kind === "temple") return <g className="c-architecture">
    <path className="c-arch-shadow" d="M335 456h330v-25h-19V294h-48v137h-30V294h-47v137h-42V294h-48v137h-30V294h-48v137h-18z" transform="translate(10 12)" />
    <path className="c-arch-stone" d="M335 456h330v-25h-19V294h-48v137h-30V294h-47v137h-42V294h-48v137h-30V294h-48v137h-18z" />
    <path className="c-arch-detail" d="M325 294h350l-24-27H349zM330 305h340M351 431h298M373 311v107m48-107v107m47-107v107m48-107v107m47-107v107m48-107v107" />
  </g>;
  if (kind === "qasr") return <g className="c-architecture">
    <path className="c-arch-shadow" d="M371 455V270h39v-38h178v38h40v185z" transform="translate(12 14)" />
    <path className="c-arch-stone" d="M371 455V270h39v-38h178v38h40v185z" />
    <path className="c-arch-detail" d="M388 455V286h42v-38h138v38h43v169M430 286h138M461 248v-27h76v27M432 314h25v24h-25zm102 0h25v24h-25zm-102 57h25v24h-25zm102 0h25v24h-25z" />
    <path className="c-arch-cut" d="M475 455v-65q22-36 44 0v65z" />
  </g>;
  return <g className="c-architecture">
    <path className="c-arch-shadow" d="M344 455V274l66-46 65 37 54-64 83 69v185z" transform="translate(12 13)" />
    <path className="c-arch-stone" d="M344 455V274l66-46 65 37 54-64 83 69v185z" />
    <path className="c-arch-detail" d="M362 455V284l48-35 65 37 53-60 67 55v174M410 249v62m118-85v85m-98 27h28v32h-28zm71-2h28v31h-28zm53 41h28v31h-28z" />
    <path className="c-arch-cut" d="M466 455v-72q27-43 54 0v72z" />
  </g>;
}

function Scene({ index, variant = "hero", overview = false }: { index: number; variant?: string; overview?: boolean }) {
  const kind = landmarkKind(index);
  const representation = index === 0 ? "Fallback marker · abstract prototype" : index < 0 ? "Journey entry · distinct from visit stops" : "Existing landmark asset · composition proxy";
  return <div className={`c-scene ${variant === "mobile" ? "c-mobile-scene" : ""}`} aria-label="Conceptual spatial scene composition">
    <div className="c-horizon" />
    <svg className="c-scene-svg" viewBox="0 0 1000 600" role="img" aria-label={`Schematic composition proxy for ${illustrativeJourney[index]?.name ?? entryName}`}>
      <path className="rock" d="M0 395 110 311l80 26 85-79 96 102 85-53 95 78 95-111 86 48 93-67 175 101v244H0z" />
      <path className="rock" d="M0 468 108 405l110 41 123-77 108 82 109-41 114 66 111-78 115 40 102-55v217H0z" opacity=".36" />
      <path className="rock-line" d="M0 395 110 311l80 26 85-79 96 102 85-53 95 78 95-111 86 48 93-67 175 101M66 407l84-45 46 20 61-47m426 61 83-40 72 28 66-44m-769 110 115-56 83 38m311 34 86-46 75 25" />
      <path className="path-shadow" d="M70 487C187 430 227 483 329 437S482 366 560 423 716 466 819 373 906 335 958 352" />
      <path className="path-light" d="M70 487C187 430 227 483 329 437S482 366 560 423 716 466 819 373 906 335 958 352" />
      <path className="path-core" d="M70 487C187 430 227 483 329 437S482 366 560 423 716 466 819 373 906 335 958 352" />
      <g opacity={overview ? ".34" : ".46"} transform="translate(75 177) scale(.35)"><Architecture kind="entry" /></g>
      <g opacity={overview ? ".38" : ".5"} transform="translate(145 145) scale(.3)"><Architecture kind="siq" /></g>
      <g opacity={overview ? ".42" : ".62"} transform="translate(690 140) scale(.3)"><Architecture kind="theatre" /></g>
      <g opacity={overview ? ".36" : ".55"} transform="translate(800 182) scale(.28)"><Architecture kind="tombs" /></g>
      <g className="c-architecture" transform={overview ? "translate(0 10) scale(.83)" : "translate(0 -3) scale(1.08)"}>
        <Architecture kind={kind} />
      </g>
      <g fill="#e4c49e" stroke="#392e29" strokeWidth="3">
        <circle cx="82" cy="480" r="7" /><circle cx="221" cy="465" r="6" /><circle cx="357" cy="424" r="7" />
        <circle cx="519" cy="411" r="7" /><circle cx="679" cy="435" r="7" /><circle cx="820" cy="372" r="7" /><circle cx="951" cy="354" r="7" />
      </g>
    </svg>
    <div className="c-scene-tag">Illustrative journey · design study<span>Scene composition study · not a live 3D viewer</span></div>
    {variant !== "mobile" && <div className="c-composition-note">{representation}. Schematic architectural composition proxy for existing production representation; not a reconstruction.</div>}
  </div>;
}

function Progression({ index, onSelect, mobile = false }: { index: number; onSelect: (n: number) => void; mobile?: boolean }) {
  return <nav aria-label="Journey progression" className={`${mobile ? "c-mobile-progress" : "c-progress"}`}>
    {!mobile && <span className="c-progress-label">Your journey · {visitCountLabel} visits</span>}
    <div className="c-progress-track">
      <button type="button" onClick={() => onSelect(-1)} className={index < 0 ? "active current-entry" : ""} aria-label={`Journey entry: ${entryName}`} aria-current={index < 0 ? "step" : undefined}><span className="c-progress-dot"><span>E</span></span></button>
      {illustrativeJourney.map((stop, i) => <button type="button" key={stop.id} onClick={() => onSelect(i)} className={index === i ? "active" : ""} aria-label={`Stop ${numberLabel(stop.order)}: ${stop.name}`} aria-current={index === i ? "step" : undefined}><span className="c-progress-dot">{numberLabel(stop.order)}</span></button>)}
    </div>
  </nav>;
}

function Header({ onBack }: { onBack: () => void }) {
  return <header className="c-header">
    <div className="c-brand"><span className="c-mark"><span>أ</span></span><span className="c-wordmark">ATHAR</span></div>
    <div className="c-head-context"><span>PETRA</span><i /> <span>YOUR JOURNEY · SPATIAL STUDY</span></div>
    <button className="c-back" type="button" onClick={onBack}><span aria-hidden="true">←</span> Journey result</button>
  </header>;
}

export function JourneyExperience({ mode }: { mode: Mode }) {
  const isMobile = mode === "mobile";
  const [selected, setSelected] = useState(mode === "opening" ? -1 : 1);
  const [overview, setOverview] = useState(mode === "overview");
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const index = Math.max(-1, Math.min(illustrativeJourney.length - 1, selected));
  const selectedStop = index >= 0 ? illustrativeJourney[index] : null;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index >= illustrativeJourney.length - 1) setPlaying(false);
      else setSelected(current => current + 1);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [playing, index]);

  const back = () => { setNotice("Your Petra Route result is ready to return to."); window.setTimeout(() => setNotice(""), 2600); };
  const focusStop = (next: number) => { setPlaying(false); setSelected(Math.max(-1, Math.min(illustrativeJourney.length - 1, next))); setOverview(false); };
  const toggleOverview = () => { setOverview(value => !value); setPlaying(false); };
  const representation = !selectedStop ? "Journey entry" : selectedStop.order === 1 ? "Fallback marker · abstract prototype" : "Existing landmark asset · composition proxy";

  if (overview) return <main className="athar-c c-screen">
    <Header onBack={back} />
    <div className="c-overview-layout">
      <div className="c-overview-head"><div><p className="c-eyebrow">ATHAR · THE SAME JOURNEY, SPATIALLY</p><h1>{visitCount} chapters, <em>one continuous place.</em></h1></div><p>From the Visitor Center through the same ordered visits from your Petra Route.</p></div>
      <div className="c-overview-landscape"><Scene index={index < 0 ? 1 : index} overview /><Progression index={index} onSelect={focusStop} /></div>
      <div className="c-chapter-row" aria-label="Select a visit chapter">
        {illustrativeJourney.map((stop, i) => <button className={`c-chapter ${index === i ? "active" : ""}`} key={stop.id} type="button" onClick={() => focusStop(i)} aria-current={index === i ? "step" : undefined}>
          <small>STOP {numberLabel(stop.order)}</small><b>{stop.name}</b><em>{stop.representation === "Prototype marker" ? "Fallback · abstract marker" : "Existing landmark · proxy"}</em>
        </button>)}
      </div>
      <div className="c-overview-actions"><p className="c-footnote">{spatialDisclosure}. {sceneDisclosure}.</p>
        <div className="c-control-row"><button className="c-button" type="button" onClick={() => { setOverview(false); focusStop(index < 0 ? Math.min(1, illustrativeJourney.length - 1) : index); }}>Focus {selectedStop?.name ?? "Treasury"} <span className="c-arrow">↗</span></button><button className="c-button primary" type="button" onClick={() => { setOverview(false); setPlaying(!playing); }}>{playing ? "Pause journey" : "Play journey"} <span className="c-arrow">{playing ? "Ⅱ" : "→"}</span></button></div>
      </div>
    </div>
    {notice && <div role="status" className="c-toast">{notice}</div>}
  </main>;

  if (mode === "opening" && index < 0) return <main className="athar-c c-screen">
    <Header onBack={back} />
    <div className="c-entry-layout">
      <div className="c-entry-copy c-copy">
        <p className="c-eyebrow">YOUR PETRA ROUTE · NOW IN SPATIAL CHAPTERS</p>
        <h1>Begin where<br />your journey <em>begins.</em></h1>
        <p className="c-subtitle">The same entry. The same ordered visits. A new way to see the journey ATHAR shaped for you.</p>
        <div className="c-entry-route" aria-label="Journey starts at Petra Visitor Center, then access, then six ordered visits">
          <span><i className="entry-symbol" /></span><span><b>ENTRY</b><small>Visitor Center</small></span><i className="route-line" />
          <span><b>ACCESS</b><small>Transit</small></span><i className="route-line" />
          {illustrativeJourney.slice(0, 3).map(stop => <span className="visit-symbol" key={stop.id}>{numberLabel(stop.order)}</span>)}
          {visitCount > 3 && <span className="visit-symbol" aria-label={`${visitCount - 3} more visits`}>…</span>}
        </div>
        <div className="c-entry-cta"><button className="c-button primary" type="button" onClick={() => focusStop(0)}>Begin journey <span className="c-arrow">→</span></button><button className="c-button quiet" type="button" onClick={toggleOverview}>View all {visitCount} visits</button></div>
        <p className="c-footnote" style={{ marginTop: 17 }}>Entry and access are distinct from numbered visits. Sample visits are illustrative.</p>
      </div>
      <div className="c-entry-art"><Scene index={-1} /><div className="c-entry-card"><small>First, your arrival</small><b>{entryName}</b><p>The journey begins here, before visit 01.</p></div></div>
    </div>
    {notice && <div role="status" className="c-toast">{notice}</div>}
  </main>;

  if (isMobile) return <main className="athar-c c-mobile-screen">
    <Header onBack={back} />
    <div className="c-mobile-frame">
      <Scene index={index} variant="mobile" />
      <Progression index={index} onSelect={focusStop} mobile />
      <section className="c-mobile-sheet" aria-label="Selected journey stop">
        <p className="c-stop-mark"><strong>{index < 0 ? "E" : numberLabel(index + 1)}</strong> {index < 0 ? "JOURNEY ENTRY" : `SELECTED VISIT · ${numberLabel(index + 1)} OF ${visitCountLabel}`}</p>
        <h1>{selectedStop?.name ?? entryName}</h1>
        <p className="c-mobile-sub">The same ordered journey from your Petra Route.</p>
        <div className="c-mobile-rep"><strong>SCENE STUDY</strong>{representation} — schematic composition proxy.</div>
        <div className="c-mobile-neighbors">
          <button type="button" onClick={() => focusStop(index - 1)} aria-label={`Previous stop: ${index > 0 ? illustrativeJourney[index - 1].name : entryName}`}><small>← PREVIOUS</small><b>{index > 0 ? illustrativeJourney[index - 1].name : entryName}</b></button>
          <button type="button" onClick={() => focusStop(index + 1)} aria-label={`Next stop: ${illustrativeJourney[Math.min(index + 1, illustrativeJourney.length - 1)].name}`}><small>NEXT →</small><b>{illustrativeJourney[Math.min(index + 1, illustrativeJourney.length - 1)].name}</b></button>
        </div>
        <div className="c-mobile-actions">
          <button className="c-button" type="button" onClick={toggleOverview}>{overview ? "Return to stop" : "Overview"} <span className="c-arrow">↗</span></button>
          <button className="c-button primary" type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play journey"} <span className="c-arrow">{playing ? "Ⅱ" : "→"}</span></button>
        </div>
        <p className="c-mobile-origin"><span>ENTRY</span> {entryName} <i>→</i> <span>ACCESS</span> Transit <i>→</i> Numbered visits</p>
        <p className="c-mobile-disclaimer">{spatialDisclosure}. {sceneDisclosure}.</p>
      </section>
    </div>
    {notice && <div role="status" className="c-toast">{notice}</div>}
  </main>;

  return <main className="athar-c c-screen">
    <Header onBack={back} />
    <div className="c-frame">
      <Scene index={index} />
      <Progression index={index} onSelect={focusStop} />
      <div className="c-layout-selected">
        <div className="c-selected-copy c-copy">
          <p className="c-stop-mark"><strong>{index < 0 ? "E" : numberLabel(index + 1)}</strong> {index < 0 ? "JOURNEY ENTRY" : `SELECTED VISIT · ${numberLabel(index + 1)} OF ${visitCountLabel}`}</p>
          <p className="c-eyebrow">A CHAPTER IN YOUR PETRA JOURNEY</p>
          <h1>{selectedStop?.name ?? entryName}</h1>
          <p className="c-scene-caption">{representation} · a schematic composition proxy, not a reconstruction.</p>
        </div>
        <aside className="c-inspector" aria-label="Selected stop and journey controls">
          <div className="c-inspector-top"><span>YOUR PETRA ROUTE</span><span>ENTRY → 01 → 02 → 03 …</span></div>
          <div className="c-inspector-position"><b>{index < 0 ? "E" : numberLabel(index + 1)}</b><span>{index < 0 ? "Journey entry · before visit 01" : `of ${visitCountLabel} selected visits`}</span></div>
          <p className="c-inspector-origin"><span>ENTRY</span> {entryName} <i>→</i> <span>ACCESS</span> Transit <i>→</i> Visits</p>
          <div className="c-rep"><strong>Scene composition study</strong>{representation}. This is not a live 3D viewer.</div>
          <div className="c-prevnext">
            <button type="button" onClick={() => focusStop(index - 1)} aria-label={`Previous stop: ${index > 0 ? illustrativeJourney[index - 1].name : entryName}`}><small>← PREVIOUS</small><b>{index > 0 ? illustrativeJourney[index - 1].name : entryName}</b></button>
            <button type="button" onClick={() => focusStop(index + 1)} aria-label={`Next stop: ${illustrativeJourney[Math.min(index + 1, illustrativeJourney.length - 1)].name}`}><small>NEXT →</small><b>{illustrativeJourney[Math.min(index + 1, illustrativeJourney.length - 1)].name}</b></button>
          </div>
          <div className="c-control-row">
            <button className="c-button" type="button" onClick={toggleOverview}>{overview ? "Focus stop" : "Overview"} <span className="c-arrow">↗</span></button>
            <button className="c-button primary" type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause journey" : "Play journey"} <span className="c-arrow">{playing ? "Ⅱ" : "→"}</span></button>
          </div>
          <p className="c-footnote">Heritage interpretation unavailable in this study.</p>
        </aside>
      </div>
    </div>
    {notice && <div role="status" className="c-toast">{notice}</div>}
  </main>;
}
