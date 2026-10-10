import { useState } from 'react';
import { ArrowDown, ArrowRight, CalendarDays, Clock3, Compass, Heart, MoveRight, Sun, WalletCards } from 'lucide-react';
import './journey-engine.css';

export function JourneyEngine() {
  const [date, setDate] = useState('Oct 18');
  const [start, setStart] = useState('7:30 AM');
  const [duration, setDuration] = useState('5 hours');
  const [interest, setInterest] = useState('Ancient stories');
  const [budget, setBudget] = useState('Thoughtful');
  const [planned, setPlanned] = useState(false);

  return (
    <main className="athar-je">
      <header className="je-topbar">
        <a href="#top" className="je-brand" aria-label="ATHAR home">
          <span className="je-brand-mark"><Compass strokeWidth={1.25} /></span>
          <span>ATHAR</span>
        </a>
        <nav className="je-nav" aria-label="Main navigation">
          <a href="#route">The journey</a>
          <a href="#preferences">How it works</a>
          <a className="je-nav-cta" href="#preferences">Make it yours <ArrowRight /></a>
        </nav>
      </header>

      <section className="je-hero" id="top">
        <div className="je-hero-copy">
          <div className="je-eyebrow je-enter">PETRA · ATHAR PILOT</div>
          <h1 className="je-enter-delay">Don’t just visit Petra.<br /><em>Follow a journey</em><br />built for you.</h1>
          <p className="je-hero-lede">Your time, your curiosities, your own way through the rose-red city. ATHAR turns what matters to you into a day that stays with you.</p>
          <div className="je-actions">
            <a href="#preferences" className="je-button-primary">Plan My Journey <ArrowRight /></a>
            <a href="#route" className="je-button-text">Explore Petra <ArrowDown /></a>
          </div>
          <div className="je-hero-note"><span />A more personal way to meet Petra</div>
        </div>

        <div className="je-image-stage" aria-label="Petra valley seen from the High Place of Sacrifice trail">
          <img src="/__mockup/images/petra-valley.jpg" alt="The carved sandstone landscape of Petra from the High Place of Sacrifice trail" />
          <div className="je-image-caption"><b>THE HIGH PLACE TRAIL</b>THE NABATAEAN CITY, YOUR WAY</div>
          <svg className="je-route" viewBox="0 0 760 572" preserveAspectRatio="none" role="img" aria-label="A three-stop route winding through Petra">
            <path d="M74 166 C173 143 214 206 299 243 C395 286 420 239 496 301 C561 355 529 412 650 445" />
            <circle className="je-route-point" cx="74" cy="166" r="6" /><circle className="je-route-core" cx="74" cy="166" r="2" />
            <circle className="je-route-point" cx="299" cy="243" r="6" /><circle className="je-route-core" cx="299" cy="243" r="2" />
            <circle className="je-route-point" cx="650" cy="445" r="6" /><circle className="je-route-core" cx="650" cy="445" r="2" />
          </svg>
          <div className="je-stop je-stop-one"><strong>01</strong>Al-Siq<small>Enter the ancient city</small></div>
          <div className="je-stop je-stop-two"><strong>02</strong>Al-Khazneh<small>The Treasury, unhurried</small></div>
          <div className="je-stop je-stop-three"><strong>03</strong>High Place of Sacrifice<small>Take the long view</small></div>
          <div className="je-route-stamp">A SAMPLE JOURNEY <b>5 hours · 3 moments</b></div>
        </div>
      </section>

      <section className="je-flow" aria-label="How ATHAR makes your Petra journey">
        <div className="je-flow-input">
          <div className="je-flow-label">WHAT YOU BRING</div>
          <div className="je-pref-items">
            <span className="je-pref-chip"><CalendarDays />{date}</span>
            <span className="je-pref-chip"><Sun />{start.toLowerCase()}</span>
            <span className="je-pref-chip"><Clock3 />{duration}</span>
            <span className="je-pref-chip"><Heart />{interest}</span>
            <span className="je-pref-chip"><WalletCards />{budget}</span>
          </div>
        </div>
        <div className="je-transform">your day, reimagined</div>
        <div className="je-engine">
          <div className="je-engine-mark"><Compass strokeWidth={1.15} /></div>
          <strong>ATHAR</strong>
          <small>HERITAGE JOURNEY ENGINE</small>
        </div>
        <div className="je-transform">a path made personal</div>
        <div className="je-flow-result">
          <div className="je-result-heading"><div className="je-flow-label">WHAT YOU DISCOVER</div><span>IN ORDER, NOT BY CHANCE</span></div>
          <p>Siq <em>→</em> Treasury <em>→</em> High Place</p>
        </div>
      </section>

      <section className="je-itinerary" id="route">
        <div className="je-itinerary-intro">
          <div className="je-section-kicker">A ROUTE WITH ROOM TO BREATHE</div>
          <h2>Petra, in your own rhythm.</h2>
          <p>Three landmarks. One unhurried line through a city made for looking closer.</p>
        </div>
        <div className="je-stops">
          <article className="je-stop-card">
            <div className="je-stop-num">01</div>
            <b>Through the Siq</b>
            <span>Follow the carved passage into another world · 45 min</span>
          </article>
          <article className="je-stop-card">
            <div className="je-stop-num">02</div>
            <b>The Treasury</b>
            <span>Meet Petra’s most storied façade on your own terms · 60 min</span>
          </article>
          <article className="je-stop-card">
            <div className="je-stop-num">03</div>
            <b>High Place</b>
            <span>Climb above the city for a quieter, wider view · 90 min</span>
          </article>
        </div>
      </section>

      <section className="je-preferences" id="preferences">
        <div className="je-preferences-title">
          <b>Make the day yours</b>
          <span>Give ATHAR a few details. Your route begins to take shape.</span>
        </div>
        <div className="je-pref-control">
          <label htmlFor="je-date">Your date</label>
          <select id="je-date" value={date} onChange={(event) => { setDate(event.target.value); setPlanned(false); }}>
            <option>Oct 18</option><option>Oct 19</option><option>Oct 20</option>
          </select>
        </div>
        <div className="je-pref-control">
          <label htmlFor="je-start">Start time</label>
          <select id="je-start" value={start} onChange={(event) => { setStart(event.target.value); setPlanned(false); }}>
            <option>7:30 AM</option><option>8:30 AM</option><option>10:00 AM</option>
          </select>
        </div>
        <div className="je-pref-control">
          <label htmlFor="je-duration">Available time</label>
          <select id="je-duration" value={duration} onChange={(event) => { setDuration(event.target.value); setPlanned(false); }}>
            <option>3 hours</option><option>5 hours</option><option>Full day</option>
          </select>
        </div>
        <div className="je-pref-control">
          <label htmlFor="je-interest">Interests</label>
          <select id="je-interest" value={interest} onChange={(event) => { setInterest(event.target.value); setPlanned(false); }}>
            <option>Ancient stories</option><option>Architecture</option><option>Quiet trails</option><option>Local culture</option>
          </select>
        </div>
        <div className="je-pref-control">
          <label htmlFor="je-budget">Budget</label>
          <select id="je-budget" value={budget} onChange={(event) => { setBudget(event.target.value); setPlanned(false); }}>
            <option>Thoughtful</option><option>Comfortable</option><option>Make it special</option>
          </select>
        </div>
        <button className="je-button-primary" onClick={() => setPlanned(true)}>Plan My Journey <MoveRight /></button>
        {planned && <span className="je-confirmation" role="status">Your Petra day is taking shape.</span>}
      </section>
    </main>
  );
}
