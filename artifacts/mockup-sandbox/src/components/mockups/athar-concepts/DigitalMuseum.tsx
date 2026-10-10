import { useState } from 'react';
import './DigitalMuseum.css';

export function DigitalMuseum() {
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const openPlanner = () => {
    setSubmitted(false);
    setPlannerOpen(true);
  };

  return (
    <main className="athar-museum">
      <div className="museum-grain" aria-hidden="true" />
      <div className="museum-shell">
        <header className="museum-topline">
          <a className="museum-brand" href="#top" aria-label="ATHAR home">
            <span className="museum-mark">A</span>
            <span><span className="museum-brandname">ATHAR</span><span className="museum-brandline">A LIVING HERITAGE JOURNEY</span></span>
          </a>
          <nav className="museum-nav" aria-label="Main navigation">
            <a href="#collection">The collection</a>
            <a href="#approach">Our approach</a>
            <button className="museum-nav-plan" type="button" onClick={openPlanner}>Plan your visit <span aria-hidden="true">↗</span></button>
          </nav>
        </header>

        <section className="museum-hero" id="top">
          <div className="museum-copy">
            <div className="museum-kicker">PETRA · ATHAR PILOT</div>
            <h1 className="museum-title">Don’t just visit Petra. <em>Follow a journey built for you.</em></h1>
            <p className="museum-deck">A place this layered deserves more than a route. Tell us what draws you here, and we’ll shape a day through Petra around your time, your pace, and your curiosity.</p>
            <div className="museum-ctas">
              <button className="museum-primary" type="button" onClick={openPlanner}><span>Plan My Journey</span><span aria-hidden="true">↗</span></button>
              <a className="museum-secondary" href="#collection">Explore Petra <span aria-hidden="true">→</span></a>
            </div>
            <div className="museum-footnote">
              <div className="museum-footnote-rule" />
              <p><strong>One ancient city.</strong><br />Many ways to encounter it.</p>
            </div>
          </div>
          <figure className="museum-visual">
            <img src="/__mockup/images/petra-siq.jpg" alt="The Treasury framed by the rose-red walls of the Siq in Petra" />
            <span className="museum-image-index">Field image · 01 / 04</span>
            <figcaption className="museum-image-caption">Al-Khazneh · The Treasury<small>View through the Siq · Petra, Jordan</small></figcaption>
            <span className="museum-image-stamp" aria-label="UNESCO World Heritage">WORLD<br />HERITAGE<br />1985</span>
            <span className="museum-coordinate">30°19′ N — 35°26′ E</span>
          </figure>
        </section>

        <section className="museum-index" aria-label="Journey themes">
          <div className="museum-index-intro">A curated encounter<strong>Begin with what moves you</strong></div>
          <div className="museum-index-item"><span className="museum-index-no">01</span><p>Carved in stone<small>THE NABATAEAN CITY</small></p></div>
          <div className="museum-index-item"><span className="museum-index-no">02</span><p>Life along the way<small>WATER · TRADE · RITUAL</small></p></div>
          <div className="museum-index-item"><span className="museum-index-no">03</span><p>Above the valley<small>TRAILS &amp; VANTAGE POINTS</small></p></div>
        </section>

        <section className="museum-story" id="approach">
          <div>
            <span className="museum-story-label">A CITY, READ CLOSELY · 01—03</span>
            <h2>Not a checklist.<br />A point of view.</h2>
          </div>
          <div className="museum-story-copy">
            <p>Petra reveals itself in passages, thresholds, and unexpected scale. Nabataean hands shaped a capital from living rock, then threaded it with water, trade, and ceremony. The best way through is not always the most direct.</p>
            <p>ATHAR is a new way to meet this place: personal journeys composed from its history and your own interests, so every turn has a reason to be there.</p>
            <p className="museum-pullquote">“The landscape is not a backdrop. It is part of the story.”</p>
          </div>
        </section>
      </div>

      <section className="museum-route" id="collection">
        <div className="museum-shell">
          <div className="museum-route-head">
            <div><span className="museum-story-label">THE LIVING COLLECTION</span><h2>Three ways into Petra</h2></div>
            <p>Every journey finds its own sequence</p>
          </div>
          <div className="museum-route-line">
            <article className="museum-route-stop"><span>01 — ARRIVAL</span><h3>The Siq opens</h3><p>A narrow passage gives way to an immense façade, cut into the rose-colored cliff.</p></article>
            <article className="museum-route-stop"><span>02 — DISCOVERY</span><h3>Water in the desert</h3><p>Follow the ingenuity of channels, cisterns, and a city sustained against the odds.</p></article>
            <article className="museum-route-stop"><span>03 — PERSPECTIVE</span><h3>Above the valley</h3><p>Take the high trail for a slower view across a landscape shaped by time.</p></article>
          </div>
        </div>
      </section>

      <footer className="museum-shell museum-footer">
        <span className="museum-footer-brand">ATHAR</span>
        <p>Petra, Jordan · A journey shaped by place</p>
        <p>Heritage, encountered personally</p>
      </footer>

      {plannerOpen && (
        <div className="museum-planner" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPlannerOpen(false);
        }}>
          <section className="museum-planner-panel" role="dialog" aria-modal="true" aria-labelledby="museum-planner-title">
            <div className="museum-planner-top"><span>ATHAR · JOURNEY COMPOSER</span><button className="museum-close" type="button" aria-label="Close planner" onClick={() => setPlannerOpen(false)}>×</button></div>
            {submitted ? (
              <>
                <h2 id="museum-planner-title">Your Petra story starts here.</h2>
                <p className="museum-planner-lede">Your preferences are noted. The ATHAR journey composer is being prepared for the pilot.</p>
                <button className="museum-primary museum-submit" type="button" onClick={() => setPlannerOpen(false)}>Return to Petra <span aria-hidden="true">↗</span></button>
              </>
            ) : (
              <>
                <h2 id="museum-planner-title">Begin with your day.</h2>
                <p className="museum-planner-lede">A few details help us find a meaningful way through the ancient city.</p>
                <form onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
                  <label className="museum-field"><span>Your date</span><input type="date" required /></label>
                  <label className="museum-field"><span>Arrive around</span><input type="time" defaultValue="08:00" required /></label>
                  <label className="museum-field"><span>Time in Petra</span><select defaultValue="full"><option value="half">Half day · 4 hours</option><option value="full">A full day · 7 hours</option><option value="long">Take your time · 2 days</option></select></label>
                  <label className="museum-field"><span>What draws you here?</span><select defaultValue=""><option value="" disabled>Choose a first interest</option><option>Ancient architecture</option><option>History &amp; archaeology</option><option>Trails &amp; landscapes</option><option>Local culture</option></select></label>
                  <label className="museum-field"><span>Budget for the day</span><select defaultValue="considered"><option value="considered">Considered</option><option>Comfortable</option><option>Open to possibilities</option></select></label>
                  <button className="museum-primary museum-submit" type="submit"><span>Shape my journey</span><span aria-hidden="true">↗</span></button>
                </form>
                <p className="museum-planner-note">Your visit, your pace. Nothing is booked or committed at this stage.</p>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
