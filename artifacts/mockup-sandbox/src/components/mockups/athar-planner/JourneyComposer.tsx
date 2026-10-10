import { useMemo, useState, type FormEvent } from 'react';
import './JourneyComposer.css';
import {
  availableTimePresets,
  formatDuration,
  formatVisitDate,
  sanitizeEligibilityAnswers,
  toISODate,
  validatePreferences,
  AVAILABLE_MINUTES_MAX,
  AVAILABLE_MINUTES_MIN,
  type PreferenceField,
  type RawPreferences,
} from './_shared/preferences';
import {
  destinations,
  interestOptions,
  pricingEligibilityQuestionIds,
  visitorCategories,
  visibleEligibilityQuestions,
  type PricingEligibilityAnswers,
  type PricingEligibilityQuestionId,
} from './_shared/model';
import { eligibilityQuestionCopy } from './_shared/eligibility-copy';

const focusTargets: Record<PreferenceField, string> = {
  destination: 'jc-destination-petra',
  visitorCategory: 'jc-visitor-jordanian',
  visitDate: 'jc-visit-date',
  startTime: 'jc-start-time',
  availableMinutes: 'jc-duration-120',
  interests: 'jc-interest-history',
  budgetJOD: 'jc-budget',
  pricingEligibility: 'jc-eligibility',
};

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

function initialHours(minutes: string) {
  const value = Number(minutes) / 60;
  return Number.isFinite(value) && value >= 0.5 ? String(value) : '';
}

export function JourneyComposer() {
  const [destination, setDestination] = useState('petra');
  const [visitorCategory, setVisitorCategory] = useState('international');
  const [visitDate, setVisitDate] = useState(dateOffset(62));
  const [startTime, setStartTime] = useState('08:30');
  const [timeChoice, setTimeChoice] = useState('240');
  const [customHours, setCustomHours] = useState(() => initialHours('240'));
  const [interests, setInterests] = useState<string[]>(['history', 'photography', 'culture']);
  const [budget, setBudget] = useState('');
  const [answers, setAnswers] = useState<PricingEligibilityAnswers>({});
  const [attempted, setAttempted] = useState(true);
  const [prototypeNotice, setPrototypeNotice] = useState(false);

  const availableMinutes = timeChoice === 'custom'
    ? (customHours.trim() && Number.isFinite(Number(customHours)) ? String(Math.round(Number(customHours) * 60)) : '')
    : timeChoice;
  const raw: RawPreferences = {
    destination,
    visitorCategory,
    visitDate,
    startTime,
    availableMinutes,
    interests,
    budgetJOD: budget,
    pricingEligibility: answers,
  };
  const today = toISODate(new Date());
  const validation = validatePreferences(raw, { today });
  const errors = attempted && !validation.ok ? validation.errors : {};
  const visibleQuestions = useMemo(
    () => visibleEligibilityQuestions(visitorCategory, answers),
    [visitorCategory, answers],
  );
  const selectedInterests = interestOptions.filter((item) => interests.includes(item.value));
  const visitorLabel = visitorCategories.find((item) => item.value === visitorCategory)?.label ?? 'Choose visitor category';
  const durationLabel = availableMinutes && Number.isFinite(Number(availableMinutes))
    ? formatDuration(Number(availableMinutes))
    : 'Not entered';
  const dateLabel = visitDate ? formatVisitDate(visitDate) : 'Not entered';
  const timeLabel = startTime ? `${startTime} · Petra local time` : 'Not entered';
  const eligibilityText = pricingEligibilityQuestionIds
    .filter((id) => answers[id])
    .map((id) => eligibilityQuestionCopy[id].summary[answers[id] as 'yes' | 'no']);

  function switchVisitor(value: string) {
    setVisitorCategory(value);
    setAnswers({});
    setAttempted(false);
  }

  function answerQuestion(id: PricingEligibilityQuestionId, answer: 'yes' | 'no') {
    setAnswers((current) => sanitizeEligibilityAnswers(destination, visitorCategory, { ...current, [id]: answer }));
  }

  function toggleInterest(value: string, checked: boolean) {
    setInterests((current) => checked ? [...current, value] : current.filter((interest) => interest !== value));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    setPrototypeNotice(false);
    const result = validatePreferences(raw, { today });
    if (!result.ok) {
      const order: PreferenceField[] = ['destination', 'visitorCategory', 'visitDate', 'startTime', 'availableMinutes', 'interests', 'budgetJOD', 'pricingEligibility'];
      const first = order.find((field) => result.errors[field]);
      const id = first === 'availableMinutes' && timeChoice === 'custom' ? 'jc-custom-hours' : (first ? focusTargets[first] : undefined);
      if (id) document.getElementById(id)?.focus();
      return;
    }
    setPrototypeNotice(true);
  }

  function describedBy(field: PreferenceField, hint?: string) {
    return [hint, errors[field] ? `jc-${field}-error` : undefined].filter(Boolean).join(' ') || undefined;
  }

  return (
    <main className="athar-composer">
      <div className="jc-wrap">
        <header className="jc-topbar">
          <a className="jc-brand" href="#jc-top" aria-label="ATHAR planner">
            <span className="jc-mark" aria-hidden="true">هـ</span><span>ATHAR</span>
          </a>
          <div className="jc-top-meta"><i aria-hidden="true" /> Petra pilot <span>·</span> Plan your visit</div>
        </header>

        <section className="jc-intro" id="jc-top">
          <div>
            <div className="jc-kicker">YOUR VISIT · 01 / 02</div>
            <h1>Begin with the shape<br />of <em>your day.</em></h1>
            <p>Time, interests and budget become the brief for a personal heritage journey. Adjust any detail as your plans take shape.</p>
          </div>
          <div className="jc-prototype-tag">Design prototype · sample inputs</div>
        </section>

        <div className="jc-composition">
          <form className="jc-form" noValidate onSubmit={submit}>
            <section className="jc-group" aria-labelledby="jc-where">
              <div className="jc-group-head"><span className="jc-number">01</span><h2 id="jc-where">Where &amp; who</h2></div>
              <span className="jc-field-label">Destination</span>
              <fieldset aria-describedby={describedBy('destination')} style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="jc-sr-only">Choose a destination</legend>
                <div className="jc-options">
                  {destinations.map((item) => {
                    const available = item.status === 'pilot';
                    return <div className={`jc-option${available ? '' : ' is-disabled'}`} key={item.slug}>
                      <input id={`jc-destination-${item.slug}`} type="radio" name="destination" value={item.slug} checked={destination === item.slug} disabled={!available} onChange={() => setDestination(item.slug)} aria-invalid={Boolean(errors.destination) || undefined} />
                      <label htmlFor={`jc-destination-${item.slug}`}>{item.name}{!available && <span className="jc-coming">Coming soon</span>}</label>
                    </div>;
                  })}
                </div>
                {errors.destination && <span id="jc-destination-error" className="jc-error">{errors.destination}</span>}
              </fieldset>
              <div style={{ marginTop: 18 }}>
                <span className="jc-field-label">Visitor category</span>
                <fieldset aria-describedby={describedBy('visitorCategory')} style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className="jc-sr-only">Choose visitor category</legend>
                  <div className="jc-options">
                    {visitorCategories.map((item) => <div className="jc-option" key={item.value}>
                      <input id={`jc-visitor-${item.value}`} type="radio" name="visitorCategory" value={item.value} checked={visitorCategory === item.value} onChange={() => switchVisitor(item.value)} aria-invalid={Boolean(errors.visitorCategory) || undefined} />
                      <label htmlFor={`jc-visitor-${item.value}`}>{item.label}</label>
                    </div>)}
                  </div>
                  {errors.visitorCategory && <span id="jc-visitorCategory-error" className="jc-error">{errors.visitorCategory}</span>}
                </fieldset>
                {visibleQuestions.length > 0 && <div className="jc-eligibility" id="jc-eligibility">
                  <p className="jc-eligibility-title">Pricing eligibility · one question at a time</p>
                  {visibleQuestions.map((id, index) => {
                    const copy = eligibilityQuestionCopy[id];
                    return <div className="jc-question" key={id}>
                      <div className="jc-question-row">
                        <div>
                          <p className="jc-question-text"><span className="jc-number">{String(index + 1).padStart(2, '0')} </span>{copy.question}</p>
                          {copy.hint && <p className="jc-question-hint">{copy.hint}</p>}
                        </div>
                        <div className="jc-yes-no" role="group" aria-label={copy.question}>
                          {(['yes', 'no'] as const).map((answer) => <button key={answer} type="button" aria-pressed={answers[id] === answer} onClick={() => answerQuestion(id, answer)}>{answer === 'yes' ? 'Yes' : 'No'}</button>)}
                        </div>
                      </div>
                    </div>;
                  })}
                </div>}
              </div>
            </section>

            <section className="jc-group" aria-labelledby="jc-when">
              <div className="jc-group-head"><span className="jc-number">02</span><h2 id="jc-when">When you’ll visit</h2></div>
              <p className="jc-helper">Tell ATHAR when you arrive and how much time you can give the site.</p>
              <div className="jc-date-grid">
                <div className="jc-input-wrap">
                  <label className="jc-field-label" htmlFor="jc-visit-date">Visit date</label>
                  <input className="jc-input" id="jc-visit-date" type="date" min={today} value={visitDate} onChange={(event) => setVisitDate(event.target.value)} aria-invalid={Boolean(errors.visitDate) || undefined} aria-describedby={describedBy('visitDate')} />
                  {errors.visitDate && <span id="jc-visitDate-error" className="jc-error">{errors.visitDate}</span>}
                </div>
                <div className="jc-input-wrap">
                  <label className="jc-field-label" htmlFor="jc-start-time">Start time</label>
                  <input className="jc-input" id="jc-start-time" type="time" step={60} value={startTime} onChange={(event) => setStartTime(event.target.value)} aria-invalid={Boolean(errors.startTime) || undefined} aria-describedby={describedBy('startTime', 'jc-time-hint')} />
                  <p className="jc-hint" id="jc-time-hint">Local time at Petra · Asia/Amman</p>
                  {errors.startTime && <span id="jc-startTime-error" className="jc-error">{errors.startTime}</span>}
                </div>
              </div>
              <div className="jc-duration">
                <span className="jc-field-label">Available time</span>
                <fieldset aria-describedby={describedBy('availableMinutes')} style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className="jc-sr-only">Choose available time</legend>
                  <div className="jc-options">
                    {availableTimePresets.map((minutes) => <div className="jc-option" key={minutes}>
                      <input id={`jc-duration-${minutes}`} type="radio" name="duration" checked={timeChoice === String(minutes)} onChange={() => setTimeChoice(String(minutes))} aria-invalid={Boolean(errors.availableMinutes) || undefined} />
                      <label htmlFor={`jc-duration-${minutes}`}>{formatDuration(minutes)}</label>
                    </div>)}
                    <div className="jc-option"><input id="jc-duration-custom" type="radio" name="duration" checked={timeChoice === 'custom'} onChange={() => setTimeChoice('custom')} /><label htmlFor="jc-duration-custom">Custom</label></div>
                  </div>
                  {timeChoice === 'custom' && <div className="jc-input-wrap" style={{ maxWidth: 230, marginTop: 12 }}>
                    <label className="jc-field-label" htmlFor="jc-custom-hours">Custom duration in hours</label>
                    <input className="jc-input" id="jc-custom-hours" type="number" inputMode="decimal" min={AVAILABLE_MINUTES_MIN / 60} max={AVAILABLE_MINUTES_MAX / 60} step=".5" value={customHours} onChange={(event) => setCustomHours(event.target.value)} aria-invalid={Boolean(errors.availableMinutes) || undefined} aria-describedby={describedBy('availableMinutes', 'jc-custom-hint')} />
                    <p className="jc-hint" id="jc-custom-hint">From 0.5 to 12 hours, in half-hour steps.</p>
                  </div>}
                  {errors.availableMinutes && <span id="jc-availableMinutes-error" className="jc-error">{errors.availableMinutes}</span>}
                </fieldset>
              </div>
            </section>

            <section className="jc-group" aria-labelledby="jc-interests">
              <div className="jc-group-head"><span className="jc-number">03</span><h2 id="jc-interests">What draws you in</h2></div>
              <p className="jc-helper">Choose every interest that belongs in your visit.</p>
              <fieldset aria-describedby={describedBy('interests')} style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="jc-sr-only">Choose interests</legend>
                <div className="jc-interest-options">
                  {interestOptions.map((item) => <div className="jc-option" key={item.value}>
                    <input id={`jc-interest-${item.value}`} type="checkbox" checked={interests.includes(item.value)} onChange={(event) => toggleInterest(item.value, event.target.checked)} aria-invalid={Boolean(errors.interests) || undefined} />
                    <label htmlFor={`jc-interest-${item.value}`}>{item.label}</label>
                  </div>)}
                </div>
                {errors.interests && <span id="jc-interests-error" className="jc-error">{errors.interests}</span>}
              </fieldset>
            </section>

            <section className="jc-group" aria-labelledby="jc-budget-heading">
              <div className="jc-group-head"><span className="jc-number">04</span><h2 id="jc-budget-heading">Your budget</h2></div>
              <div className="jc-budget-row">
                <div className="jc-input-wrap">
                  <label className="jc-field-label" htmlFor="jc-budget">Budget · JOD</label>
                  <input className="jc-input" id="jc-budget" type="number" inputMode="decimal" min="0" step="any" placeholder="Enter an amount" value={budget} onChange={(event) => setBudget(event.target.value)} aria-invalid={Boolean(errors.budgetJOD) || undefined} aria-describedby={describedBy('budgetJOD')} required />
                  {errors.budgetJOD && <span id="jc-budgetJOD-error" className="jc-error">{errors.budgetJOD}</span>}
                </div>
                <p className="jc-budget-note">Your planned spend, entered by you. This is an input—not a recommendation or calculated price.</p>
              </div>
            </section>
            <div className="jc-submit">
              <p className="jc-submit-note">These details form a constraint brief. This prototype does not generate a journey or estimate prices.</p>
              <button type="submit">Generate My Journey <span aria-hidden="true">→</span></button>
            </div>
            {prototypeNotice && <p className="jc-status" role="status">Your brief is complete. No journey is generated in this design prototype.</p>}
          </form>

          <aside className="jc-preview" aria-label="Live visit brief preview">
            <div className="jc-photo">
              <img src="/__mockup/images/petra-planner.png" alt="Warm sandstone landscape at Petra" />
              <span className="jc-photo-caption">Petra · Jordan</span>
            </div>
            <h2 className="jc-preview-title">Your visit, taking shape.</h2>
            <p className="jc-preview-subtitle">A live summary of the constraints you set—nothing generated yet.</p>
            <div className="jc-preview-line" />
            <div className="jc-preview-label">01 · Your visit brief</div>
            <ul className="jc-summary-list">
              <li className="jc-summary-item"><span>Destination</span><span>{destinations.find((item) => item.slug === destination)?.name ?? 'Not selected'}</span></li>
              <li className="jc-summary-item"><span>Visitor</span><span>{visitorLabel}</span></li>
              <li className="jc-summary-item"><span>Date</span><span>{dateLabel}</span></li>
              <li className="jc-summary-item"><span>Start</span><span>{timeLabel}</span></li>
              <li className="jc-summary-item"><span>Available time</span><span>{durationLabel}</span></li>
              <li className="jc-summary-item"><span>Interests</span><span className="jc-interest-pills">{selectedInterests.length ? selectedInterests.map((item) => <span className="jc-interest-pill" key={item.value}>{item.label}</span>) : 'Not selected'}</span></li>
              <li className="jc-summary-item"><span>Budget</span><span>{budget ? `${budget} JOD` : 'Not entered'}</span></li>
              {eligibilityText.map((text, index) => <li className="jc-summary-item" key={index}><span>Eligibility</span><span>{text}</span></li>)}
            </ul>
            <div className="jc-outline">
              <div className="jc-outline-head"><h3>Journey outline</h3><span className="jc-outline-status">Not generated</span></div>
              <p>This space is reserved for a future journey. It contains no stops, route, duration, or recommendations.</p>
              <div className="jc-outline-slots" aria-hidden="true"><div className="jc-outline-slot"><i />Your visit brief</div><div className="jc-outline-slot"><i />Journey structure</div><div className="jc-outline-slot"><i />Heritage context</div></div>
            </div>
            <p className="jc-note">Design note — Persistent editing lets the visit brief respond immediately as constraints change. Keeping the output deliberately ungenerated makes the product promise clear without implying a route or result that does not exist.</p>
          </aside>
        </div>

        <footer className="jc-footer"><strong>ATHAR</strong><span>Journey planning concept · Petra pilot</span><span>All sample values are editable</span></footer>
      </div>
    </main>
  );
}

export default JourneyComposer;
