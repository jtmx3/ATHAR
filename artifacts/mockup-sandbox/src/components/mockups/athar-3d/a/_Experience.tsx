import { useEffect, useState } from "react";
import { entryName, illustrationDisclosure, illustrativeJourney, numberLabel, sceneDisclosure, spatialDisclosure } from "../_shared";
import "./_group.css";

type View = "opening" | "selected" | "overview" | "mobile";
type Stop = (typeof illustrativeJourney)[number];

const startStop = illustrativeJourney[0];
const treasury = illustrativeJourney[1];

function LandmarkPlate({ selected, overview, mobile }: { selected: Stop | null; overview: boolean; mobile: boolean }) {
  const isSiq = selected?.id === "petra-siq";
  return (
    <svg className={`a-landscape ${overview ? "is-overview" : ""}`} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A conceptual sandstone canyon and landmark composition">
      <defs>
        <linearGradient id="a-sky" x2="0" y2="1"><stop stopColor="#d9b897"/><stop offset=".49" stopColor="#c88d67"/><stop offset="1" stopColor="#986b55"/></linearGradient>
        <linearGradient id="a-cliff-left" x2=".94" y2=".1"><stop stopColor="#493b35"/><stop offset=".34" stopColor="#87634e"/><stop offset="1" stopColor="#c3936d"/></linearGradient>
        <linearGradient id="a-cliff-right" x2=".12" y2=".1"><stop stopColor="#c89469"/><stop offset=".38" stopColor="#765344"/><stop offset="1" stopColor="#3d332e"/></linearGradient>
        <linearGradient id="a-ground" x2="0" y2="1"><stop stopColor="#b78460"/><stop offset="1" stopColor="#453a34"/></linearGradient>
        <linearGradient id="a-facade" x2="0" y2="1"><stop stopColor="#e2b485"/><stop offset=".56" stopColor="#b87b57"/><stop offset="1" stopColor="#755344"/></linearGradient>
        <radialGradient id="a-sun"><stop stopColor="#fff1d2" stopOpacity=".82"/><stop offset="1" stopColor="#fff1d2" stopOpacity="0"/></radialGradient>
        <filter id="a-soft"><feGaussianBlur stdDeviation="24"/></filter>
        <filter id="a-shadow"><feGaussianBlur stdDeviation="10"/></filter>
        <pattern id="a-strata" width="84" height="62" patternUnits="userSpaceOnUse"><path d="M0 18 Q30 8 84 15 M-12 46 Q26 38 90 42" fill="none" stroke="#f0c69d" strokeOpacity=".19" strokeWidth="2"/></pattern>
      </defs>
      <rect width="1440" height="900" fill="url(#a-sky)"/>
      <ellipse cx="860" cy="360" rx="430" ry="310" fill="url(#a-sun)"/>
      <path d="M0 474 Q160 418 304 483 T600 459 Q760 411 923 471 T1220 446 L1440 470 V900 H0Z" fill="#c89770" opacity=".68"/>
      <path d="M0 0H400 Q408 145 470 258 Q500 322 474 435 Q452 535 526 640 L624 900H0Z" fill="url(#a-cliff-left)"/>
      <path d="M0 0H400 Q408 145 470 258 Q500 322 474 435 Q452 535 526 640 L624 900H0Z" fill="url(#a-strata)" opacity=".72"/>
      <path d="M1440 0H1048 Q1010 156 960 242 Q920 331 1016 443 Q1074 530 996 647 L892 900H1440Z" fill="url(#a-cliff-right)"/>
      <path d="M1440 0H1048 Q1010 156 960 242 Q920 331 1016 443 Q1074 530 996 647 L892 900H1440Z" fill="url(#a-strata)" opacity=".58"/>
      <path d="M526 900 Q590 692 650 554 Q711 439 722 352 Q747 490 819 582 Q899 701 947 900Z" fill="#d8aa7d" opacity=".28"/>
      <path d="M0 690 Q250 650 500 718 Q710 777 914 700 Q1195 620 1440 697V900H0Z" fill="url(#a-ground)"/>
      <path d="M0 713 Q288 675 512 740 Q752 800 985 722 Q1201 658 1440 720" fill="none" stroke="#ddb08a" strokeOpacity=".24" strokeWidth="3"/>
      <path d="M15 300 Q154 280 317 329 M35 370 Q192 348 391 397 M1090 245 Q1237 207 1430 252 M1042 323 Q1230 285 1434 333" fill="none" stroke="#efc39d" strokeOpacity=".2" strokeWidth="5"/>
      {selected?.id === "petra-treasury" && (
        <g className="a-monument" transform={mobile ? "translate(528 55) scale(.92)" : overview ? "translate(557 340) scale(.72)" : "translate(528 218) scale(1.12)"}>
          <g className={mobile ? "a-treasury-building is-mobile" : "a-treasury-building"}>
            <ellipse cx="177" cy="454" rx="230" ry="34" fill="#211c19" opacity=".55" filter="url(#a-shadow)"/>
            <path d="M26 432L43 445V459L26 448Z M330 432L348 444V458L330 447Z" fill="#4a362c"/>
            <path d="M26 224L43 235V445L26 432Z M330 224L348 235V444L330 432Z" fill="#674734"/>
            <path d="M26 224H330V432H26Z" fill="url(#a-facade)" stroke="#ecc093" strokeOpacity=".7" strokeWidth="3"/>
            <path d="M13 448H348V465H13Z" fill="#76503c"/>
            <path d="M20 437H338V449H20Z" fill="#c08a61" stroke="#e9bc91" strokeWidth="2"/>
            <path d="M14 220H343V235H14Z" fill="#d5a273" stroke="#f0c79d" strokeWidth="2"/>
            <path d="M27 270H330 M26 330H330 M26 390H330" stroke="#7a5039" strokeOpacity=".62" strokeWidth="4"/>
            <path d="M46 424V247 M100 424V247 M154 424V247 M208 424V247 M262 424V247 M316 424V247" stroke="#efd0aa" strokeWidth="11"/>
            <path d="M44 248L57 235H88L101 248 M98 248L111 235H142L155 248 M152 248L165 235H196L209 248 M206 248L219 235H250L263 248 M260 248L273 235H304L317 248" fill="#bb8058" stroke="#efd0aa" strokeWidth="2"/>
            <path d="M127 424V338H226V424Z" fill="#51382d" stroke="#e1ae7e" strokeWidth="3"/>
            <path d="M142 424V353H211V424Z" fill="#302721"/>
            <path d="M23 230L25 216H331L334 230Z" fill="#704b38"/>
            <path d="M57 196L101 137L143 196Z M224 196L266 137L310 196Z" fill="#b87952" stroke="#f0c398" strokeWidth="3"/>
            <path d="M57 196H143 M224 196H310" stroke="#634333" strokeWidth="4"/>
            <path d="M26 247L183 182L330 247Z" fill="#d49a68" stroke="#f4cba0" strokeWidth="3"/>
            <path d="M143 196V154A40 40 0 0 1 223 154V196Z" fill="#976344" stroke="#efc092" strokeWidth="4"/>
            <path d="M150 169A33 33 0 0 1 216 169 M150 179A33 33 0 0 0 216 179 M158 153V190 M169 140V194 M183 136V196 M197 140V194 M208 153V190" fill="none" stroke="#e8b789" strokeWidth="2"/>
            <path d="M137 196H229V205H137Z" fill="#76503b" stroke="#ecc092" strokeWidth="2"/>
            <path d="M177 148V129Q177 121 183 117Q189 121 189 129V148L199 155V162H167V155Z" fill="#e4b17e" stroke="#51392c" strokeWidth="2"/>
            <path d="M177 131Q166 128 165 137Q166 143 177 145 M189 131Q200 128 201 137Q200 143 189 145 M174 128H192 M183 117V112" fill="none" stroke="#edc295" strokeWidth="2"/>
            <path d="M35 219L57 196 M330 219L310 196" stroke="#f1c89c" strokeWidth="3"/>
          </g>
        </g>
      )}
      {selected && !isSiq && selected.id !== "petra-treasury" && (
        <g className="a-visit-plinth" transform={mobile ? "translate(628 305)" : overview ? "translate(650 484)" : "translate(628 425)"}>
          <ellipse cx="106" cy="202" rx="150" ry="23" fill="#302620" opacity=".48" filter="url(#a-shadow)"/>
          <path d="M12 133L48 119H166L203 133V164L166 179H48L12 164Z" fill="#76523d" stroke="#e2b386" strokeWidth="2"/>
          <path d="M25 126L51 92H164L190 126V142L164 153H51L25 142Z" fill="#c08b63" stroke="#efc59b" strokeWidth="2"/>
          <path d="M51 92L76 73H141L164 92Z" fill="#d5a276" stroke="#f0c99f" strokeWidth="2"/>
          <text x="107" y="125" textAnchor="middle" fill="#f7e5d0" fontSize="25" fontFamily="Georgia,serif">{numberLabel(selected.order)}</text>
          <text x="107" y="220" textAnchor="middle" fill="#f3ddc4" fontSize="12" letterSpacing="2">NUMBERED VISIT · SCHEMATIC PLINTH</text>
        </g>
      )}
      {isSiq && <g className="a-fallback" transform="translate(588 374)"><ellipse cx="145" cy="378" rx="162" ry="24" fill="#312824" opacity=".45"/><path d="M25 372V126Q29 94 58 75L88 40L112 84V372Z" fill="#b88662" stroke="#e3b58d" strokeWidth="3"/><path d="M176 372V100L211 48L243 95Q269 112 270 151V372Z" fill="#805943" stroke="#d9a67d" strokeWidth="3"/><path d="M130 361V220Q130 202 147 202Q164 202 164 220V361Z" fill="#4c3930"/><path d="M7 372H292V390H7Z" fill="#aa7958"/><text x="145" y="422" textAnchor="middle" fill="#f3ddc4" fontSize="12" letterSpacing="3">ABSTRACT PROTOTYPE MARKER</text></g>}
      {overview && illustrativeJourney.map((stop, index) => {
        const positions = [[170, 644], [682, 380], [830, 580], [998, 520], [1210, 455], [1330, 395]];
        const [x, y] = positions[index % positions.length];
        return <g key={stop.id} className="a-overview-marker" transform={`translate(${x} ${y})`}><circle r={stop.id === selected?.id ? 21 : 15} fill={stop.id === selected?.id ? "#ead0ad" : "#644539"} stroke="#efd1aa" strokeWidth="2"/><text y="4" textAnchor="middle" fill={stop.id === selected?.id ? "#49352d" : "#f8ecdc"} fontSize="10" fontWeight="700">{numberLabel(stop.order)}</text></g>;
      })}
      <path d={overview ? "M170 644 Q350 560 520 530 T682 490 Q750 650 830 580 T998 520 Q1080 485 1210 455 T1330 395" : "M169 708 Q301 660 405 688 T635 671 Q746 650 871 683 T1100 661 Q1244 642 1328 677"} fill="none" stroke="#f1d0a2" strokeOpacity=".52" strokeWidth="2" strokeDasharray="2 12"/>
      <rect width="1440" height="900" fill="url(#a-sky)" opacity=".04"/>
      <rect width="1440" height="900" fill="url(#a-sun)" opacity=".12" filter="url(#a-soft)"/>
    </svg>
  );
}

function stopLabel(stop: Stop) { return `${numberLabel(stop.order)} · ${stop.name}`; }

export function JourneyExperience({ view }: { view: View }) {
  const isMobile = view === "mobile";
  const [selectedId, setSelectedId] = useState<string | null>(view === "opening" ? null : treasury.id);
  const [overview, setOverview] = useState(view === "overview");
  const [revealed, setRevealed] = useState(view !== "opening");
  const [playing, setPlaying] = useState(false);
  const selected = illustrativeJourney.find((stop) => stop.id === selectedId) ?? null;
  const selectedIndex = selected ? illustrativeJourney.findIndex((stop) => stop.id === selected.id) : -1;
  const previous = selectedIndex > 0 ? illustrativeJourney[selectedIndex - 1] : null;
  const next = selectedIndex >= 0 && selectedIndex < illustrativeJourney.length - 1 ? illustrativeJourney[selectedIndex + 1] : null;
  const choose = (stop: Stop) => { setSelectedId(stop.id); setOverview(false); setRevealed(true); };
  const revealNext = () => { choose(startStop); };
  const entryActive = selected === null;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const following = selectedIndex < 0 ? illustrativeJourney[0] : illustrativeJourney[selectedIndex + 1];
      if (following) {
        setSelectedId(following.id);
        setOverview(false);
      } else {
        setPlaying(false);
      }
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [playing, selectedIndex]);

  return (
    <main className={`athar-a ${isMobile ? "a-mobile" : ""} a-${view}`} aria-label="ATHAR conceptual Petra journey experience">
      <LandmarkPlate selected={selected} overview={overview} mobile={isMobile} />
      <div className="a-atmosphere" aria-hidden="true" />
      <header className="a-header">
        <div className="a-brand"><span className="a-mark">A</span><span>ATHAR</span><i /></div>
        <div className="a-header-center"><span>PETRA</span><b>YOUR JOURNEY, SPATIALLY</b></div>
        <button className="a-back" type="button" onClick={() => { setSelectedId(null); setOverview(false); setRevealed(false); }} aria-label="Return to journey entry">← <span>JOURNEY RESULT</span></button>
      </header>
      <div className="a-scene-label">CONCEPTUAL SPACE <span>·</span> SAME JOURNEY</div>

      {!isMobile && <aside className="a-rail" aria-label="Journey progression">
        <div className="a-rail-heading"><small>THE SAME JOURNEY</small><span>{String(illustrativeJourney.length).padStart(2, "0")} VISITS</span></div>
        <button className={`a-entry ${entryActive ? "is-active" : ""}`} onClick={() => { setSelectedId(null); setOverview(false); setRevealed(true); }} type="button"><span className="a-entry-symbol">○</span><span><small>ENTRY</small><b>{entryName}</b></span></button>
        <div className="a-access"><span className="a-access-symbol">⌁</span><small>ACCESS</small></div>
        <div className="a-stop-list">
          {illustrativeJourney.map((stop) => <button key={stop.id} type="button" onClick={() => choose(stop)} className={`a-stop ${stop.id === selected?.id ? "is-active" : ""}`}>
            <span className="a-stop-dot">{numberLabel(stop.order)}</span><span className="a-stop-name">{stop.name}</span><span className="a-stop-line" />
          </button>)}
        </div>
        <p className="a-rail-foot">ORDERED AS IN YOUR<br/>JOURNEY RESULT</p>
      </aside>}

      {view === "opening" && !revealed && <section className="a-opening-copy">
        <div className="a-kicker"><span /> FROM YOUR JOURNEY RESULT</div>
        <h1>Your Petra<br/><em>journey.</em></h1>
        <p>The same entry. The same {illustrativeJourney.length} selected visits. Begin at Petra Visitor Center; next, 01 Siq.</p>
        <div className="a-opening-route"><span className="a-entry-symbol">○</span><b>ENTRY</b><i />{illustrativeJourney.slice(0, 3).map((stop) => <span key={stop.id}>{numberLabel(stop.order)}</span>)}<small>…</small></div>
        <button className="a-reveal" type="button" onClick={() => setRevealed(true)}>REVEAL FIRST STOP <span>↗</span></button>
      </section>}

      {view === "opening" && revealed && <div className="a-reveal-note"><span className="a-entry-symbol">○</span><div><small>JOURNEY ENTRY</small><b>{entryName}</b><p>Next · 01 Siq</p></div><button type="button" onClick={() => choose(startStop)}>CONTINUE <span>→</span></button></div>}

      {overview && <div className="a-overview-copy"><small>THE FULL EXPEDITION</small><h1>One journey.<br/><em>{illustrativeJourney.length} visits.</em></h1><span>ENTRY → ACCESS → 01—{numberLabel(illustrativeJourney.length)}</span><p>Select a numbered visit to focus the composition.</p></div>}

      {selected && <section className={`a-identity ${isMobile ? "a-identity-mobile" : ""}`} aria-live="polite">
        <div className="a-identity-top"><span>VISIT {numberLabel(selected.order)} <i /> {numberLabel(selectedIndex + 1)} OF {String(illustrativeJourney.length).padStart(2, "0")}</span><span className="a-proxy">{selected.representation === "Prototype marker" ? "PROTOTYPE MARKER" : "EXISTING LANDMARK · COMPOSITION PROXY"}</span></div>
        <h1>{selected.name}<sup>{numberLabel(selected.order)}</sup></h1>
        <div className="a-identity-bottom"><p>{selected.representation === "Prototype marker" ? "Abstract prototype marker — not a reconstructed landmark." : selected.id === "petra-treasury" ? "Schematic proxy for an existing landmark asset." : "Numbered plinth proxy — no landmark reconstruction implied."}</p>
          <div className="a-controls">
            <button type="button" className="a-overview-button" onClick={() => setOverview(!overview)} aria-pressed={overview}>{overview ? "FOCUS STOP" : "OVERVIEW"}</button>
            <button type="button" className="a-play" onClick={() => setPlaying(!playing)} aria-pressed={playing}>{playing ? "Ⅱ  PAUSE JOURNEY" : "▶  PLAY JOURNEY"}</button>
            <button type="button" className="a-step" onClick={() => previous && choose(previous)} disabled={!previous} aria-label={previous ? `Previous stop: ${previous.name}` : "No previous visit"}>← <span>{previous ? stopLabel(previous) : "—"}</span></button>
            <button type="button" className="a-step a-next" onClick={() => next && choose(next)} disabled={!next} aria-label={next ? `Next stop: ${next.name}` : "End of journey"}><span>{next ? `NEXT · ${stopLabel(next)}` : "JOURNEY END"}</span> →</button>
          </div>
        </div>
      </section>}

      {isMobile && <div className="a-mobile-progress">
        <div className="a-mobile-origin"><span className="a-entry-symbol">○</span><span><small>ENTRY</small><b>{entryName}</b></span><i /><span className="a-origin-access"><small>ACCESS</small><b>Transit</b></span></div>
        <div className="a-mobile-track" aria-label="Select a visit">
          <button className="a-entry-mobile" aria-label="Journey entry" type="button" onClick={() => { setSelectedId(null); setOverview(false); }}>○</button>
          {illustrativeJourney.map((stop) => <button key={stop.id} type="button" aria-label={`Visit ${numberLabel(stop.order)}: ${stop.name}`} aria-pressed={selected?.id === stop.id} onClick={() => choose(stop)} className={selected?.id === stop.id ? "is-active" : ""}>{numberLabel(stop.order)}</button>)}
        </div>
        <div className="a-mobile-next"><span>UP NEXT</span><b>{next ? stopLabel(next) : entryActive ? `01 · ${startStop.name}` : "Journey complete"}</b><button type="button" onClick={() => next ? choose(next) : entryActive ? revealNext() : setOverview(true)}>{next || entryActive ? "NEXT →" : "OVERVIEW →"}</button></div>
      </div>}

      {entryActive && view !== "opening" && <section className="a-entry-card"><small>JOURNEY BEGINS</small><h1>{entryName}</h1><p>Access → first visit, 01 Siq</p><button type="button" onClick={revealNext}>REVEAL 01 · SIQ <span>→</span></button></section>}
      {!isMobile && <div className="a-bottom-mark"><span>ENTRY</span>{illustrativeJourney.map((stop) => <span className="a-bottom-stop" key={stop.id}><i />{numberLabel(stop.order)}</span>)}</div>}
      <footer className="a-footer"><span>{illustrationDisclosure}</span><span>{spatialDisclosure}</span><span className="a-disclosure">{sceneDisclosure}</span></footer>
    </main>
  );
}
