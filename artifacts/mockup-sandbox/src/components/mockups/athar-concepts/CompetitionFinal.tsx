import { useState } from 'react';
import { ArrowDown, ArrowRight, CalendarDays, Clock3, Compass, Heart, MoveRight, Sun, WalletCards } from 'lucide-react';
import './competition-final.css';

export function CompetitionFinal() {
  const [visitDate, setVisitDate] = useState('18 October');
  const [startTime, setStartTime] = useState('7:30 AM');
  const [availableTime, setAvailableTime] = useState('5 hours');
  const [interest, setInterest] = useState('Heritage & architecture');
  const [budget, setBudget] = useState('Flexible');
  const [noted, setNoted] = useState(false);

  return (
    <main className="athar-c2">
      <header className="c2-topbar">
        <a href="#c2-top" className="c2-brand" aria-label="ATHAR home">
          <span className="c2-brand-mark"><Compass strokeWidth={1.2} /></span>
          <span>ATHAR</span>
        </a>
        <nav className="c2-nav" aria-label="Main navigation">
          <a href="#c2-journey">The journey</a>
          <a href="#c2-views">Journey views</a>
          <a className="c2-nav-cta" href="#c2-visit">Shape your visit <ArrowRight /></a>
        </nav>
      </header>

      <section className="c2-hero" id="c2-top">
        <div className="c2-hero-copy">
          <div className="c2-eyebrow c2-reveal">PETRA <span>·</span> ATHAR PILOT</div>
          <h1 className="c2-reveal-late">Don’t just visit Petra.<br /><em>Follow a journey</em><br />built for you.</h1>
          <p className="c2-hero-lede">Your time, interests and budget become the beginning of a more personal way through Petra. Tell ATHAR what matters; see a considered journey take shape.</p>
          <div className="c2-actions">
            <a href="#c2-visit" className="c2-button-primary">Plan My Journey <ArrowRight /></a>
            <a href="#c2-journey" className="c2-button-text">Explore Petra <ArrowDown /></a>
          </div>
          <div className="c2-hero-note"><span />A journey shaped around your visit</div>
        </div>

        <div className="c2-image-stage" aria-label="Petra valley landscape with an illustrative, conceptual sample route">
          <img src="/__mockup/images/petra-valley.jpg" alt="Wide sandstone valley at Petra, seen from a trail above the city" />
          <div className="c2-image-shade" />
          <div className="c2-image-caption"><b>PETRA VALLEY</b>JOURNEY CANVAS <span>·</span> SAMPLE</div>
          <div className="c2-image-legend"><span className="c2-legend-dot" />CONCEPT ROUTE · NOT GEOGRAPHIC GUIDANCE</div>
          <svg className="c2-route-line" viewBox="0 0 760 554" preserveAspectRatio="none" aria-hidden="true">
            <path d="M87 149 C179 155 197 215 286 233 C375 250 420 224 478 303 C530 373 538 403 663 433" />
            <circle className="c2-route-halo" cx="87" cy="149" r="10" />
            <circle className="c2-route-dot" cx="87" cy="149" r="4" />
            <circle className="c2-route-halo" cx="286" cy="233" r="10" />
            <circle className="c2-route-dot" cx="286" cy="233" r="4" />
            <circle className="c2-route-halo" cx="663" cy="433" r="10" />
            <circle className="c2-route-dot" cx="663" cy="433" r="4" />
          </svg>
          <div className="c2-route-stop c2-stop-a"><span>01</span><b>Al-Siq</b><small>SAMPLE STOP</small></div>
          <div className="c2-route-stop c2-stop-b"><span>02</span><b>Al-Khazneh</b><small>SAMPLE STOP</small></div>
          <div className="c2-route-stop c2-stop-c"><span>03</span><b>High Place of Sacrifice</b><small>SAMPLE STOP</small></div>
          <div className="c2-photo-index"><span>01 / 03</span><i />A PERSONAL JOURNEY, IN CONCEPT</div>
        </div>
      </section>

      <section className="c2-flow" aria-label="Illustrative journey from visitor preferences through ATHAR to a sample Petra journey">
        <div className="c2-flow-side c2-flow-visit">
          <div className="c2-flow-kicker"><span>01</span> YOUR VISIT <small>SAMPLE INPUTS</small></div>
          <div className="c2-flow-values">
            <span><CalendarDays />{visitDate}</span>
            <span><Sun />{startTime}</span>
            <span><Clock3 />{availableTime} available</span>
            <span><Heart />{interest}</span>
            <span><WalletCards />{budget} budget</span>
          </div>
        </div>
        <div className="c2-flow-connector"><span>your details</span><i><ArrowRight /></i></div>
        <div className="c2-engine">
          <div className="c2-engine-mark"><Compass strokeWidth={1.1} /></div>
          <div className="c2-engine-word">ATHAR</div>
          <div className="c2-engine-caption">JOURNEY ENGINE</div>
          <div className="c2-engine-status">DESIGN CONCEPT</div>
        </div>
        <div className="c2-flow-connector c2-flow-connector-last"><span>becomes</span><i><ArrowRight /></i></div>
        <div className="c2-flow-side c2-flow-journey">
          <div className="c2-flow-kicker"><span>02</span> YOUR PETRA JOURNEY <small>SAMPLE · PROTOTYPE</small></div>
          <div className="c2-flow-route">Al-Siq <em>→</em> Al-Khazneh <em>→</em> High Place</div>
          <div className="c2-flow-disclaimer">Illustrative sequence and positions only · not navigation</div>
        </div>
      </section>

      <section className="c2-journey" id="c2-journey">
        <div className="c2-journey-intro">
          <div className="c2-section-kicker">YOUR PETRA JOURNEY <span>·</span> SAMPLE / PROTOTYPE</div>
          <h2>A route is a story<br />with room to breathe.</h2>
          <p>The example sequence below shows how a personal journey might be presented. It is conceptual, not a map or geographic guidance.</p>
        </div>
        <div className="c2-stops">
          <article className="c2-stop">
            <div className="c2-stop-rule"><span>01</span><i /></div>
            <div className="c2-stop-kind">SAMPLE STOP</div>
            <h3>Al-Siq</h3>
            <p>Begin the illustrated sequence.</p>
          </article>
          <article className="c2-stop">
            <div className="c2-stop-rule"><span>02</span><i /></div>
            <div className="c2-stop-kind">SAMPLE STOP</div>
            <h3>Al-Khazneh</h3>
            <p>A second point in the sample journey.</p>
          </article>
          <article className="c2-stop">
            <div className="c2-stop-rule"><span>03</span><i /></div>
            <div className="c2-stop-kind">SAMPLE STOP</div>
            <h3>High Place of Sacrifice</h3>
            <p>A third point in the sample journey.</p>
          </article>
        </div>
      </section>

      <section className="c2-views" id="c2-views">
        <div className="c2-views-heading">
          <div>
            <div className="c2-section-kicker">A JOURNEY, SEEN FOUR WAYS</div>
            <h2>One personal route.<br /><em>More ways to understand it.</em></h2>
          </div>
          <p>These are planned presentation views—not live tools. Each would make a different part of the journey legible.</p>
        </div>
        <div className="c2-view-list">
          <article className="c2-view">
            <div className="c2-view-index">01</div>
            <div className="c2-view-symbol c2-symbol-timeline"><i /><i /><i /></div>
            <div><div className="c2-view-title">Timeline</div><p>A possible sequence through the day. No stop durations are calculated here.</p></div>
            <div className="c2-planned">PLANNED VIEW</div>
          </article>
          <article className="c2-view">
            <div className="c2-view-index">02</div>
            <div className="c2-view-symbol c2-symbol-route"><i /><i /><i /></div>
            <div><div className="c2-view-title">Route</div><p>A conceptual order of places. No geographic route or navigation is shown.</p></div>
            <div className="c2-planned">PLANNED VIEW</div>
          </article>
          <article className="c2-view">
            <div className="c2-view-index">03</div>
            <div className="c2-view-symbol c2-symbol-heritage"><span>هـ</span></div>
            <div><div className="c2-view-title">Heritage</div><p>Contextual interpretation, accompanied by references when implemented.</p></div>
            <div className="c2-planned">PLANNED VIEW</div>
          </article>
          <article className="c2-view">
            <div className="c2-view-index">04</div>
            <div className="c2-view-symbol c2-symbol-3d"><span>3</span><i /></div>
            <div><div className="c2-view-title">3D</div><p>A considered spatial view is a future concept; no 3D viewer exists here.</p></div>
            <div className="c2-planned">PLANNED VIEW</div>
          </article>
        </div>
        <div className="c2-siq-image">
          <img src="/__mockup/images/petra-siq.jpg" alt="A view through the Siq toward the Treasury at Petra" />
          <div className="c2-siq-caption"><span>LANDSCAPE STUDY</span><b>Petra, through the Siq.</b><small>LOCAL PHOTO · ATHAR DESIGN CONCEPT</small></div>
        </div>
      </section>

      <section className="c2-confidence">
        <div className="c2-confidence-mark"><Compass strokeWidth={1.15} /></div>
        <div className="c2-confidence-main">
          <div className="c2-section-kicker">THE JOURNEY SHOULD EARN YOUR TRUST</div>
          <h2>Confidence &amp; sources</h2>
          <p>In an implemented journey, references and the basis for each suggestion should be visible beside the experience—not hidden behind it.</p>
        </div>
        <div className="c2-confidence-note">
          <span>PROTOTYPE NOTE</span>
          <p>No source checks, citations, confidence scores or generated journey are represented in this design concept.</p>
        </div>
      </section>

      <section className="c2-visit" id="c2-visit">
        <div className="c2-visit-heading">
          <div className="c2-section-kicker">YOUR VISIT <span>·</span> SAMPLE INPUTS</div>
          <h2>Start with what matters to you.</h2>
          <p>Change the illustrative inputs. This design prototype does not generate a journey.</p>
        </div>
        <div className="c2-inputs">
          <div className="c2-input">
            <label htmlFor="c2-date">Date <small>SAMPLE</small></label>
            <select id="c2-date" value={visitDate} onChange={(event) => { setVisitDate(event.target.value); setNoted(false); }}>
              <option>18 October</option><option>19 October</option><option>20 October</option>
            </select>
          </div>
          <div className="c2-input">
            <label htmlFor="c2-start">Start time <small>SAMPLE</small></label>
            <select id="c2-start" value={startTime} onChange={(event) => { setStartTime(event.target.value); setNoted(false); }}>
              <option>7:30 AM</option><option>8:30 AM</option><option>10:00 AM</option>
            </select>
          </div>
          <div className="c2-input">
            <label htmlFor="c2-available">Available time <small>SAMPLE</small></label>
            <select id="c2-available" value={availableTime} onChange={(event) => { setAvailableTime(event.target.value); setNoted(false); }}>
              <option>3 hours</option><option>5 hours</option><option>Full day</option>
            </select>
          </div>
          <div className="c2-input">
            <label htmlFor="c2-interest">Interests <small>SAMPLE</small></label>
            <select id="c2-interest" value={interest} onChange={(event) => { setInterest(event.target.value); setNoted(false); }}>
              <option>Heritage &amp; architecture</option><option>Quiet trails</option><option>Local culture</option>
            </select>
          </div>
          <div className="c2-input">
            <label htmlFor="c2-budget">Budget <small>SAMPLE</small></label>
            <select id="c2-budget" value={budget} onChange={(event) => { setBudget(event.target.value); setNoted(false); }}>
              <option>Flexible</option><option>Value-conscious</option><option>Special occasion</option>
            </select>
          </div>
          <button className="c2-button-primary" onClick={() => setNoted(true)}>Plan My Journey <MoveRight /></button>
          {noted && <p className="c2-prototype-response" role="status">Sample inputs updated. No journey is generated in this prototype.</p>}
        </div>
      </section>

      <footer className="c2-footer">
        <a href="#c2-top" className="c2-brand c2-footer-brand"><span className="c2-brand-mark"><Compass strokeWidth={1.2} /></span><span>ATHAR</span></a>
        <span>JOURNEY DESIGN CONCEPT <i /> PETRA, JORDAN</span>
        <a href="#c2-top" className="c2-back-top">BACK TO THE BEGINNING <ArrowRight /></a>
      </footer>
    </main>
  );
}
