import { useState } from "react";

export function CinematicHeritage() {
  const [planned, setPlanned] = useState(false);

  return (
    <main className="athar-cinematic">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
        .athar-cinematic {
          --ac-ivory: #f2eee4;
          --ac-paper: #e9e2d3;
          --ac-sand: #bc8660;
          --ac-ochre: #c69a55;
          --ac-ink: #262522;
          --ac-muted: #c9c0ae;
          background: var(--ac-ivory);
          color: var(--ac-ink);
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          overflow: hidden;
        }
        .athar-cinematic * { box-sizing: border-box; }
        .ac-header {
          height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 6.1%;
          background: var(--ac-ivory);
          position: relative;
          z-index: 3;
        }
        .ac-brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: inherit; }
        .ac-mark {
          width: 31px; height: 31px; border: 1px solid #8e7654; border-radius: 50%;
          display: grid; place-items: center; color: #886d43; font: italic 19px 'Instrument Serif', serif;
        }
        .ac-wordmark { font-size: 13px; font-weight: 700; letter-spacing: .27em; }
        .ac-nav { display: flex; align-items: center; gap: 39px; }
        .ac-nav a {
          color: #59564f; text-decoration: none; font-size: 11px; letter-spacing: .12em;
          transition: color .2s ease;
        }
        .ac-nav a:hover { color: #a1713d; }
        .ac-nav .ac-nav-cta {
          border: 1px solid #84755e; padding: 12px 19px; color: var(--ac-ink);
          transition: background .25s ease, color .25s ease;
        }
        .ac-nav .ac-nav-cta:hover { background: var(--ac-ink); color: var(--ac-ivory); }
        .ac-hero {
          height: 690px; min-height: 610px; position: relative; isolation: isolate;
          color: var(--ac-ivory); background: #514032;
          display: flex; flex-direction: column; justify-content: center;
        }
        .ac-hero::before {
          content: ''; position: absolute; inset: 0; z-index: -2;
          background-image: url('/__mockup/images/petra-siq.jpg');
          background-position: center 48%; background-size: cover;
          transform: scale(1.015);
          animation: ac-arrive 1.5s cubic-bezier(.2,.65,.3,1) both;
        }
        .ac-hero::after {
          content: ''; position: absolute; inset: 0; z-index: -1;
          background:
            linear-gradient(90deg, rgba(24,24,21,.79) 0%, rgba(26,25,21,.62) 34%, rgba(29,27,22,.1) 75%, rgba(24,22,18,.18) 100%),
            linear-gradient(0deg, rgba(20,19,17,.62) 0%, transparent 34%, rgba(30,27,23,.12) 100%);
        }
        .ac-hero-content {
          width: 100%; padding: 0 10.1%; margin-top: -13px; position: relative;
          animation: ac-rise .9s .12s both;
        }
        .ac-eyebrow {
          color: #e2c58d; font-size: 10px; font-weight: 600; letter-spacing: .27em;
          display: flex; align-items: center; gap: 12px; margin-bottom: 25px;
        }
        .ac-eyebrow::before { content: ''; width: 27px; border-top: 1px solid #c49c5d; }
        .ac-title {
          max-width: 710px; margin: 0; font: 400 clamp(54px, 6.2vw, 88px)/.97 'Instrument Serif', Georgia, serif;
          letter-spacing: -.035em; text-wrap: balance;
        }
        .ac-title em { color: #e6c992; font-weight: 400; }
        .ac-deck {
          margin: 24px 0 0; max-width: 407px; color: rgba(244,239,225,.79);
          font: 400 14px/1.75 'DM Sans', sans-serif; letter-spacing: .012em;
        }
        .ac-actions { display: flex; align-items: center; gap: 26px; margin-top: 33px; }
        .ac-primary {
          display: inline-flex; height: 51px; align-items: center; gap: 22px; padding: 0 19px;
          background: var(--ac-ivory); color: #2c2a25; text-decoration: none; font-size: 11px;
          font-weight: 600; letter-spacing: .08em; transition: background .25s, transform .25s;
        }
        .ac-primary:hover { background: #e4c994; transform: translateY(-2px); }
        .ac-arrow { font-size: 17px; line-height: 1; }
        .ac-secondary {
          display: inline-flex; align-items: center; gap: 10px; color: var(--ac-ivory);
          font-size: 11px; letter-spacing: .1em; text-decoration: none;
          transition: color .2s ease;
        }
        .ac-secondary:hover { color: #e6c992; }
        .ac-play {
          width: 27px; height: 27px; border: 1px solid rgba(242,238,228,.7); border-radius: 50%;
          display: grid; place-items: center; font-size: 8px; padding-left: 2px;
        }
        .ac-location {
          position: absolute; right: 6.15%; top: 36px; color: rgba(246,240,225,.8);
          text-align: right; font-size: 9px; letter-spacing: .19em; line-height: 1.8;
        }
        .ac-location strong { display: block; color: #ead4a8; font-weight: 500; }
        .ac-route {
          position: absolute; right: 8.5%; top: 28%; width: 25%; height: 48%;
          max-width: 310px; opacity: .86; pointer-events: none;
        }
        .ac-route path { stroke: rgba(237,211,159,.72); stroke-width: 1; stroke-dasharray: 3 6; fill: none; }
        .ac-route circle { fill: #d7b46e; stroke: rgba(255,244,218,.72); stroke-width: 1; }
        .ac-route text { fill: #f3e6ca; font: 9px 'DM Sans', sans-serif; letter-spacing: 1px; }
        .ac-caption {
          position: absolute; bottom: 30px; left: 6.1%; display: flex; align-items: center; gap: 13px;
          color: rgba(245,239,226,.72); font-size: 9px; letter-spacing: .16em; text-transform: uppercase;
        }
        .ac-caption-line { width: 35px; border-top: 1px solid rgba(238,216,173,.75); }
        .ac-index {
          position: absolute; bottom: 30px; right: 6.1%; display: flex; align-items: center; gap: 11px;
          color: rgba(245,239,226,.78); font: 11px 'DM Sans', sans-serif; letter-spacing: .12em;
        }
        .ac-index b { font-size: 17px; font-weight: 400; color: #f1dfbd; }
        .ac-below {
          min-height: 228px; display: grid; grid-template-columns: 1.05fr 1.4fr .9fr;
          align-items: center; gap: 45px; padding: 35px 10.1% 38px;
        }
        .ac-kicker { color: #9b7950; font-size: 9px; letter-spacing: .22em; font-weight: 600; }
        .ac-below h2 {
          margin: 10px 0 0; font: 400 31px/1.03 'Instrument Serif', Georgia, serif;
          letter-spacing: -.02em; max-width: 270px;
        }
        .ac-below-copy { border-left: 1px solid #c8bba4; padding-left: 28px; color: #6e685d; font-size: 12px; line-height: 1.75; max-width: 420px; }
        .ac-below-copy p { margin: 0; }
        .ac-facts { display: flex; justify-content: flex-end; gap: 29px; }
        .ac-fact { min-width: 70px; }
        .ac-fact strong { display: block; font: 400 23px 'Instrument Serif', Georgia, serif; color: #7e5738; }
        .ac-fact span { display: block; margin-top: 5px; color: #827a6d; font-size: 8px; letter-spacing: .14em; text-transform: uppercase; }
        .ac-planner {
          background: #302e29; color: var(--ac-ivory); padding: 72px max(10.1%, calc((100% - 1160px)/2)) 82px;
          display: grid; grid-template-columns: 1fr 1.15fr; align-items: center; gap: 70px;
        }
        .ac-planner h2 { margin: 13px 0 12px; font: 400 46px/.99 'Instrument Serif', Georgia, serif; }
        .ac-planner p { max-width: 360px; color: #c8c1b4; font-size: 12px; line-height: 1.7; }
        .ac-planner form { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 14px; }
        .ac-planner label { color: #cfc3ad; font-size: 9px; letter-spacing: .12em; text-transform: uppercase; }
        .ac-planner input, .ac-planner select {
          display: block; width: 100%; margin-top: 8px; height: 43px; border: 1px solid #696359;
          border-radius: 0; background: #393731; color: #f2eee4; padding: 0 11px; font: 12px 'DM Sans', sans-serif;
        }
        .ac-planner button {
          grid-column: 1 / -1; height: 46px; border: 0; background: #d5b576; color: #292720;
          text-align: left; padding: 0 15px; font: 600 10px 'DM Sans', sans-serif; letter-spacing: .12em;
          cursor: pointer; transition: background .2s;
        }
        .ac-planner button:hover { background: #ead4a7; }
        .ac-confirm { grid-column: 1/-1; color: #e5cb93; font-size: 12px; }
        .ac-footer { display: flex; justify-content: space-between; padding: 22px 6.1%; color: #82796b; font-size: 9px; letter-spacing: .14em; }
        @keyframes ac-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ac-arrive { from { opacity: .75; transform: scale(1.045); } to { opacity: 1; transform: scale(1.015); } }
        @media (max-width: 760px) {
          .ac-header { height: 68px; padding: 0 22px; }
          .ac-nav { gap: 15px; }
          .ac-nav a:not(.ac-nav-cta) { display: none; }
          .ac-nav .ac-nav-cta { padding: 10px 12px; font-size: 9px; }
          .ac-hero { height: 700px; min-height: 640px; }
          .ac-hero::before { background-position: 56% center; }
          .ac-hero::after { background: linear-gradient(90deg, rgba(25,24,21,.74), rgba(25,24,21,.21)), linear-gradient(0deg, rgba(22,20,18,.65), transparent 60%); }
          .ac-hero-content { padding: 0 25px; margin-top: -15px; }
          .ac-title { max-width: 520px; font-size: clamp(53px, 12.3vw, 76px); }
          .ac-deck { max-width: 330px; font-size: 13px; }
          .ac-route { right: 3%; top: auto; bottom: 52px; width: 39%; height: 30%; opacity: .62; }
          .ac-location { right: 24px; top: 24px; font-size: 8px; }
          .ac-caption { left: 24px; bottom: 23px; font-size: 8px; }
          .ac-index { right: 24px; bottom: 23px; }
          .ac-below { grid-template-columns: 1fr 1fr; gap: 22px; padding: 35px 25px; }
          .ac-below h2 { font-size: 29px; }
          .ac-below-copy { border-left: 0; padding-left: 0; }
          .ac-facts { grid-column: 1/-1; justify-content: flex-start; border-top: 1px solid #d2c8b7; padding-top: 19px; }
          .ac-planner { grid-template-columns: 1fr; gap: 28px; padding: 54px 25px; }
          .ac-planner h2 { font-size: 40px; }
          .ac-footer { padding: 20px 25px; gap: 16px; flex-wrap: wrap; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ac-hero-content, .ac-hero::before { animation: none; }
          .ac-primary, .ac-nav a, .ac-secondary { transition: none; }
        }
      `}</style>
      <header className="ac-header">
        <a className="ac-brand" href="#top" aria-label="Athar home">
          <span className="ac-mark">A</span><span className="ac-wordmark">ATHAR</span>
        </a>
        <nav className="ac-nav" aria-label="Main navigation">
          <a href="#petra">The place</a>
          <a href="#journey">Our approach</a>
          <a className="ac-nav-cta" href="#plan">Begin your journey <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <section className="ac-hero" id="top" aria-label="A personal journey through Petra">
        <div className="ac-location"><strong>WĀDI MŪSĀ · JORDAN</strong>30°19′ N &nbsp; 35°27′ E</div>
        <svg className="ac-route" viewBox="0 0 310 300" aria-hidden="true">
          <path d="M210 18 C185 62 247 72 194 113 S122 151 151 183 S194 213 112 245 S76 264 38 286" />
          <circle cx="210" cy="18" r="4" /><text x="222" y="21">01</text>
          <circle cx="194" cy="113" r="4" /><text x="207" y="116">02</text>
          <circle cx="151" cy="183" r="4" /><text x="164" y="186">03</text>
          <circle cx="112" cy="245" r="4" /><text x="125" y="248">04</text>
        </svg>
        <div className="ac-hero-content">
          <div className="ac-eyebrow">PETRA · ATHAR PILOT</div>
          <h1 className="ac-title">Don’t just visit Petra.<br />Follow a journey <em>built for you.</em></h1>
          <p className="ac-deck">A thousand-year story, found at your own pace. The path is yours to make.</p>
          <div className="ac-actions">
            <a className="ac-primary" href="#plan">Plan My Journey <span className="ac-arrow" aria-hidden="true">↗</span></a>
            <a className="ac-secondary" href="#petra"><span className="ac-play" aria-hidden="true">▶</span> Explore Petra</a>
          </div>
        </div>
        <div className="ac-caption"><span className="ac-caption-line" /> The Siq · Petra, Jordan</div>
        <div className="ac-index"><b>01</b> <span>—</span> <span>THE FIRST TURN</span></div>
      </section>

      <section className="ac-below" id="petra">
        <div>
          <div className="ac-kicker">A PLACE WITH MANY PATHS</div>
          <h2>Petra is not one story.</h2>
        </div>
        <div className="ac-below-copy" id="journey">
          <p>It is a Nabataean city carved into rose stone, a high trail above the valley, a doorway held in shadow. Tell us what draws you here. We’ll help you find your way in.</p>
        </div>
        <div className="ac-facts" aria-label="Petra details">
          <div className="ac-fact"><strong>6th c. BCE</strong><span>First settlement</span></div>
          <div className="ac-fact"><strong>UNESCO</strong><span>World Heritage</span></div>
        </div>
      </section>

      <section className="ac-planner" id="plan">
        <div>
          <div className="ac-kicker">YOUR TIME. YOUR TEMPO.</div>
          <h2>Start with what<br />you have.</h2>
          <p>Share a few details. We’ll shape a route around your hours, your curiosity, and the things you came to see.</p>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); setPlanned(true); }}>
          <label>Visit date<input type="date" required /></label>
          <label>Arrive at<input type="time" defaultValue="08:00" required /></label>
          <label>Time at Petra<select defaultValue="half"><option value="half">Half day</option><option value="full">A full day</option><option value="two">Two days</option></select></label>
          <label>What draws you here?<select defaultValue="history"><option value="history">Nabataean history</option><option value="trails">Trails & viewpoints</option><option value="craft">Living heritage & craft</option></select></label>
          <button type="submit">{planned ? "YOUR JOURNEY IS TAKING SHAPE — EDIT DETAILS" : "SHAPE MY JOURNEY  ↗"}</button>
          {planned && <div className="ac-confirm" role="status">A starting point, made personal. Your Petra route is ready to shape.</div>}
        </form>
      </section>
      <footer className="ac-footer"><span>ATHAR — A DIFFERENT WAY THROUGH PETRA</span><span>MADE FOR THE MOMENT YOU ARRIVE</span></footer>
    </main>
  );
}
