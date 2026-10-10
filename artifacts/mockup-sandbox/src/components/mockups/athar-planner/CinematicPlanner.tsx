import { useMemo, useState, type FormEvent } from "react";
import {
  availableTimePresets,
  formatDuration,
  sanitizeEligibilityAnswers,
  toISODate,
  validatePreferences,
  AVAILABLE_MINUTES_MAX,
  AVAILABLE_MINUTES_MIN,
  type RawPreferences,
} from "./_shared/preferences";
import {
  destinations,
  interestOptions,
  visitorCategories,
  visibleEligibilityQuestions,
  type PricingEligibilityAnswers,
  type PricingEligibilityQuestionId,
} from "./_shared/model";
import { eligibilityQuestionCopy } from "./_shared/eligibility-copy";
import "./cinematic-planner.css";

const today = toISODate(new Date());
const sampleDate = toISODate(new Date(Date.now() + 45 * 24 * 60 * 60 * 1000));

function minutesChoice(minutes: string) {
  return availableTimePresets.includes(Number(minutes)) ? minutes : "custom";
}

export function CinematicPlanner() {
  const [destination, setDestination] = useState("petra");
  const [visitorCategory, setVisitorCategory] = useState("international");
  const [visitDate, setVisitDate] = useState(sampleDate);
  const [startTime, setStartTime] = useState("08:30");
  const [timeChoice, setTimeChoice] = useState(minutesChoice("240"));
  const [customHours, setCustomHours] = useState("");
  const [interests, setInterests] = useState<string[]>(["history", "photography"]);
  const [budget, setBudget] = useState("");
  const [eligibilityAnswers, setEligibilityAnswers] = useState<PricingEligibilityAnswers>({});
  const [submitted, setSubmitted] = useState(true);
  const [response, setResponse] = useState("");

  const raw: RawPreferences = {
    destination,
    visitorCategory,
    visitDate,
    startTime,
    availableMinutes:
      timeChoice === "custom" ? String(Math.round(Number(customHours) * 60)) : timeChoice,
    interests,
    budgetJOD: budget,
    pricingEligibility: eligibilityAnswers,
  };
  const validation = useMemo(
    () => validatePreferences(raw, { today }),
    [destination, visitorCategory, visitDate, startTime, timeChoice, customHours, interests, budget, eligibilityAnswers],
  );
  const errors = submitted && !validation.ok ? validation.errors : {};
  const visibleQuestions = visibleEligibilityQuestions(visitorCategory, eligibilityAnswers);

  function updateEligibility(id: PricingEligibilityQuestionId, answer: "yes" | "no") {
    setEligibilityAnswers((current) =>
      sanitizeEligibilityAnswers(destination, visitorCategory, { ...current, [id]: answer }),
    );
  }

  function toggleInterest(value: string) {
    setInterests((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setResponse("");
    if (!validation.ok) {
      const first = [
        "destination",
        "visitorCategory",
        "visitDate",
        "startTime",
        "availableMinutes",
        "interests",
        "budgetJOD",
      ].find((field) => field in validation.errors);
      const targetIds: Record<string, string> = {
        destination: "destination-petra",
        visitorCategory: "visitor-category-jordanian",
        visitDate: "cinematic-date",
        startTime: "cinematic-time",
        availableMinutes: timeChoice === "custom" ? "cinematic-hours" : "available-time-120",
        interests: "interest-history",
        budgetJOD: "cinematic-budget",
      };
      const target = first ? targetIds[first] : undefined;
      if (target) document.getElementById(target)?.focus();
      return;
    }
    setResponse("Your preferences are captured. No journey is generated in this design prototype.");
  }

  return (
    <main className="cinematic-planner" id="cinematic-top">
      <header className="cp-header">
        <a href="#cinematic-top" className="cp-brand" aria-label="ATHAR planner home">
          <span className="cp-mark" aria-hidden="true">A</span>
          <span>ATHAR</span>
        </a>
        <div className="cp-header-note"><span>JOURNEY PLANNER</span><i /> PETRA, JORDAN</div>
        <a className="cp-header-link" href="#planner-form">Your visit <span aria-hidden="true">↓</span></a>
      </header>

      <section className="cp-hero" aria-label="Petra landscape">
        <img src="/__mockup/images/petra-planner.png" alt="Sandstone cliffs framing the Petra landscape" />
        <div className="cp-hero-shade" />
        <div className="cp-hero-caption"><span>01 / PLACE</span><i /> PETRA, JORDAN</div>
        <div className="cp-hero-copy">
          <p className="cp-eyebrow">YOUR TIME. YOUR WAY THROUGH PETRA.</p>
          <h1>Begin with<br /><em>the visit you have.</em></h1>
          <p>Tell ATHAR what is possible for you. Your constraints are the beginning of a more personal heritage journey.</p>
        </div>
        <div className="cp-photo-label">A HERITAGE JOURNEY, SHAPED AROUND YOU</div>
      </section>

      <div className="cp-form-wrap" id="planner-form">
        <form className="cp-form" noValidate onSubmit={handleSubmit}>
          <div className="cp-form-head">
            <div>
              <p className="cp-kicker"><span>01</span> YOUR VISIT <b>·</b> SAMPLE INPUTS</p>
              <h2>Plan around what matters.</h2>
            </div>
            <p className="cp-prototype-note">DESIGN PROTOTYPE<br />Inputs are illustrative and editable.</p>
          </div>

          <section className="cp-section">
            <div className="cp-section-title"><span>01</span><div><p>PLACE &amp; VISITOR</p><h3>Where are you going?</h3></div></div>
            <div className="cp-section-content">
              <fieldset className="cp-fieldset" aria-describedby={errors.destination ? "cp-destination-error" : undefined}>
                <legend>Destination</legend>
                <div className="cp-choice-row">
                  {destinations.map((place) => {
                    const available = place.status === "pilot";
                    return (
                      <label key={place.slug} className={`cp-choice ${destination === place.slug ? "is-selected" : ""} ${!available ? "is-disabled" : ""}`}>
                        <input id={`destination-${place.slug}`} type="radio" name="destination" value={place.slug} checked={destination === place.slug} disabled={!available} onChange={() => setDestination(place.slug)} />
                        <span>{place.name}</span>
                        {!available && <small>Coming soon</small>}
                        {available && <small>Available for planning</small>}
                      </label>
                    );
                  })}
                </div>
                {errors.destination && <p className="cp-error" id="cp-destination-error">{errors.destination}</p>}
              </fieldset>
              <fieldset className="cp-fieldset">
                <legend>Visitor category</legend>
                <div className="cp-choice-row cp-category-row">
                  {visitorCategories.map((category) => (
                    <label key={category.value} className={`cp-choice ${visitorCategory === category.value ? "is-selected" : ""}`}>
                      <input id={`visitor-category-${category.value}`} type="radio" name="visitorCategory" value={category.value} checked={visitorCategory === category.value} onChange={() => { setVisitorCategory(category.value); setEligibilityAnswers({}); }} />
                      <span>{category.label}</span>
                    </label>
                  ))}
                </div>
                {errors.visitorCategory && <p className="cp-error">{errors.visitorCategory}</p>}
              </fieldset>

              {visitorCategory === "international" && (
                <div className="cp-eligibility" id="pricing-eligibility">
                  <div className="cp-eligibility-heading"><span>ENTRY ELIGIBILITY</span><small>Asked one at a time · answers remain visible</small></div>
                  {visibleQuestions.map((id, index) => {
                    const copy = eligibilityQuestionCopy[id as PricingEligibilityQuestionId];
                    const answer = eligibilityAnswers[id as PricingEligibilityQuestionId];
                    return (
                      <fieldset className={`cp-question ${answer ? "is-answered" : "is-current"}`} key={id}>
                        <legend><span>{String(index + 1).padStart(2, "0")}</span>{copy.question}</legend>
                        {copy.hint && <p>{copy.hint}</p>}
                        <div className="cp-answer-row">
                          {(["yes", "no"] as const).map((value) => (
                            <label key={value} className={`cp-answer ${answer === value ? "is-selected" : ""}`}>
                              <input type="radio" name={`eligibility-${id}`} value={value} checked={answer === value} onChange={() => updateEligibility(id as PricingEligibilityQuestionId, value)} />
                              {value === "yes" ? "Yes" : "No"}
                            </label>
                          ))}
                          {answer && <span className="cp-recorded">RECORDED</span>}
                        </div>
                      </fieldset>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="cp-section">
            <div className="cp-section-title"><span>02</span><div><p>TIME</p><h3>When will you visit?</h3></div></div>
            <div className="cp-section-content">
              <div className="cp-input-grid">
                <div className="cp-control">
                  <label htmlFor="cinematic-date">Visit date</label>
                  <input id="cinematic-date" type="date" min={today} value={visitDate} onChange={(event) => setVisitDate(event.target.value)} aria-invalid={Boolean(errors.visitDate)} aria-describedby={errors.visitDate ? "cp-date-error" : undefined} />
                  {errors.visitDate && <p className="cp-error" id="cp-date-error">{errors.visitDate}</p>}
                </div>
                <div className="cp-control">
                  <label htmlFor="cinematic-time">Local start time</label>
                  <input id="cinematic-time" type="time" step={60} value={startTime} onChange={(event) => setStartTime(event.target.value)} aria-invalid={Boolean(errors.startTime)} aria-describedby="cp-time-hint" />
                  <small id="cp-time-hint">Petra local time · Asia/Amman</small>
                  {errors.startTime && <p className="cp-error">{errors.startTime}</p>}
                </div>
              </div>
              <fieldset className="cp-fieldset cp-duration">
                <legend>Available time <small>How long you can spend on site</small></legend>
                <div className="cp-duration-row">
                  {availableTimePresets.map((minutes) => (
                    <label key={minutes} className={`cp-pill ${timeChoice === String(minutes) ? "is-selected" : ""}`}>
                      <input id={`available-time-${minutes}`} type="radio" name="availableTime" value={minutes} checked={timeChoice === String(minutes)} onChange={() => setTimeChoice(String(minutes))} />
                      {formatDuration(minutes)}
                    </label>
                  ))}
                  <label className={`cp-pill ${timeChoice === "custom" ? "is-selected" : ""}`}>
                    <input type="radio" name="availableTime" value="custom" checked={timeChoice === "custom"} onChange={() => setTimeChoice("custom")} />Custom
                  </label>
                </div>
                {timeChoice === "custom" && <div className="cp-control cp-custom-hours"><label htmlFor="cinematic-hours">Custom duration in hours</label><input id="cinematic-hours" type="number" inputMode="decimal" min={AVAILABLE_MINUTES_MIN / 60} max={AVAILABLE_MINUTES_MAX / 60} step={0.5} placeholder="e.g. 5.5" value={customHours} onChange={(event) => setCustomHours(event.target.value)} /><small>Between 0.5 and 12 hours, in half-hour steps.</small></div>}
                {errors.availableMinutes && <p className="cp-error">{errors.availableMinutes}</p>}
              </fieldset>
            </div>
          </section>

          <section className="cp-section">
            <div className="cp-section-title"><span>03</span><div><p>INTERESTS</p><h3>What draws you in?</h3></div></div>
            <div className="cp-section-content">
              <fieldset className="cp-fieldset" aria-describedby={errors.interests ? "cp-interest-error" : undefined}>
                <legend>Select all that apply</legend>
                <div className="cp-interest-list">
                  {interestOptions.map((interest, index) => (
                    <label key={interest.value} className={`cp-interest ${interests.includes(interest.value) ? "is-selected" : ""}`}>
                      <input id={`interest-${interest.value}`} type="checkbox" checked={interests.includes(interest.value)} onChange={() => toggleInterest(interest.value)} />
                      <span className="cp-interest-index">{String(index + 1).padStart(2, "0")}</span><span>{interest.label}</span><i aria-hidden="true">{interests.includes(interest.value) ? "✓" : "+"}</i>
                    </label>
                  ))}
                </div>
                {errors.interests && <p className="cp-error" id="cp-interest-error">{errors.interests}</p>}
              </fieldset>
            </div>
          </section>

          <section className="cp-section cp-budget-section">
            <div className="cp-section-title"><span>04</span><div><p>BUDGET</p><h3>What have you set aside?</h3></div></div>
            <div className="cp-section-content">
              <div className="cp-control cp-budget-control">
                <label htmlFor="cinematic-budget">Your budget <span>JOD</span></label>
                <input id="cinematic-budget" type="number" inputMode="decimal" min="0" step="any" placeholder="Enter an amount" value={budget} onChange={(event) => setBudget(event.target.value)} aria-invalid={Boolean(errors.budgetJOD)} aria-describedby={errors.budgetJOD ? "cp-budget-error" : "cp-budget-hint"} />
                {errors.budgetJOD ? <p className="cp-error" id="cp-budget-error">{errors.budgetJOD}</p> : <small id="cp-budget-hint">An amount you choose · not a price estimate</small>}
              </div>
            </div>
          </section>

          <div className="cp-submit">
            <p>These details help ATHAR understand the shape of your visit.<br /><strong>No journey is generated in this prototype.</strong></p>
            <button type="submit">Generate My Journey <span aria-hidden="true">→</span></button>
            {response && <p className="cp-response" role="status">{response}</p>}
          </div>
        </form>
      </div>

      <footer className="cp-footer">
        <a href="#cinematic-top" className="cp-brand"><span className="cp-mark" aria-hidden="true">A</span><span>ATHAR</span></a>
        <p>HERITAGE, SHAPED AROUND YOUR VISIT</p>
        <div className="cp-design-note"><span>DESIGN NOTE</span><p>The landscape leads; the solid ivory planner keeps every real constraint close at hand. A cinematic threshold, without implying that a journey already exists.</p></div>
      </footer>
    </main>
  );
}
