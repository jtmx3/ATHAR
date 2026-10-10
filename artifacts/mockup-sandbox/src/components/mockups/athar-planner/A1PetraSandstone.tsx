import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Compass } from "lucide-react";
import {
  availableTimePresets,
  AVAILABLE_MINUTES_MAX,
  AVAILABLE_MINUTES_MIN,
  formatDuration,
  sanitizeEligibilityAnswers,
  toISODate,
  validatePreferences,
  type PreferenceErrors,
  type PreferenceField,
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
import "./a1-petra-sandstone.css";

const stepTitles = ["Destination", "Visitor", "Timing", "Interests", "Budget"];
const initialSamples = {
  destination: "petra",
  visitorCategory: "international",
  visitDate: "2027-10-18",
  startTime: "07:30",
  availableMinutes: "240",
  interests: ["history", "photography", "architecture"],
  budgetJOD: "75",
};

function durationChoice(minutes: number) {
  const hours = minutes / 60;
  return `${hours}h`;
}

export function A1PetraSandstone() {
  const [step, setStep] = useState(0);
  const [destination, setDestination] = useState(initialSamples.destination);
  const [visitorCategory, setVisitorCategory] = useState(initialSamples.visitorCategory);
  const [visitDate, setVisitDate] = useState(initialSamples.visitDate);
  const [startTime, setStartTime] = useState(initialSamples.startTime);
  const [availableMinutes, setAvailableMinutes] = useState(initialSamples.availableMinutes);
  const [customHours, setCustomHours] = useState("5");
  const [interests, setInterests] = useState<string[]>(initialSamples.interests);
  const [budgetJOD, setBudgetJOD] = useState(initialSamples.budgetJOD);
  const [eligibility, setEligibility] = useState<PricingEligibilityAnswers>({});
  const [attempted, setAttempted] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const raw: RawPreferences = useMemo(() => ({
    destination,
    visitorCategory,
    visitDate,
    startTime,
    availableMinutes: availableMinutes === "custom"
      ? (Number(customHours) > 0 ? String(Math.round(Number(customHours) * 60)) : customHours ? "invalid" : "")
      : availableMinutes,
    interests,
    budgetJOD,
    pricingEligibility: eligibility,
  }), [destination, visitorCategory, visitDate, startTime, availableMinutes, customHours, interests, budgetJOD, eligibility]);
  const validation = validatePreferences(raw, { today: toISODate(new Date()) });
  const errors: PreferenceErrors = attempted && !validation.ok ? validation.errors : {};
  const eligibilityQuestions = visibleEligibilityQuestions(visitorCategory, eligibility);
  const progressLabel = `0${step + 1} / 05`;
  const timingSummary = `${visitDate} · ${startTime} · ${availableMinutes === "custom" ? customHours ? `${customHours}h` : "Custom" : formatDuration(Number(availableMinutes))}`;
  const interestSummary = interests.length
    ? interestOptions.filter((item) => interests.includes(item.value)).map((item) => item.label).join(" · ")
    : "Choose interests";
  const stepSummaries = [
    destination === "petra" ? "Petra" : destination,
    visitorCategories.find((item) => item.value === visitorCategory)?.label ?? "Choose category",
    timingSummary,
    interestSummary,
    budgetJOD ? `${budgetJOD} JOD` : "Enter your amount",
  ];

  function changeVisitor(value: string) {
    setVisitorCategory(value);
    setEligibility({});
  }

  function answerEligibility(id: PricingEligibilityQuestionId, answer: "yes" | "no") {
    setEligibility((current) =>
      sanitizeEligibilityAnswers(destination, visitorCategory, { ...current, [id]: answer }),
    );
  }

  function toggleInterest(value: string, checked: boolean) {
    setInterests((current) => checked ? [...current, value] : current.filter((item) => item !== value));
  }

  function stepForError(field: PreferenceField) {
    if (field === "destination") return 0;
    if (field === "visitorCategory" || field === "pricingEligibility") return 1;
    if (field === "visitDate" || field === "startTime" || field === "availableMinutes") return 2;
    if (field === "interests") return 3;
    return 4;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (!validation.ok) {
      const firstError = Object.keys(validation.errors)[0] as PreferenceField | undefined;
      if (firstError) {
        setStep(stepForError(firstError));
        window.setTimeout(() => {
          const section = document.querySelector(".a1g-step-content");
          const input = section?.querySelector<HTMLElement>('[aria-invalid="true"], input:not([disabled])');
          input?.focus();
        }, 0);
      }
      setSubmitted(false);
      return;
    }
    setSubmitted(true);
  }

  function previewError() {
    setBudgetJOD("");
    setAttempted(true);
    setShowValidation(true);
    setSubmitted(false);
    setStep(4);
    window.setTimeout(() => document.getElementById("a1g-budget")?.focus(), 0);
  }

  function updateValue(setter: (value: string) => void, value: string) {
    setter(value);
    setSubmitted(false);
  }

  const currentDescription = [
    "Choose the place you are planning to visit. Only Petra is currently open for planning.",
    "Your visitor category is an input to the planning process. International visitors may see a short sequence of eligibility questions.",
    "Set the date, local start time and the time you can spend at Petra. These are your constraints, not a suggested itinerary.",
    "Choose every subject that matters to you. Select at least one.",
    "Enter the amount you plan to spend, in Jordanian Dinar. This is your input—not a price estimate.",
  ][step];

  return (
    <main className="athar-a1g">
      <div className="a1g-shell">
        <header className="a1g-topbar">
          <div className="a1g-brand"><span className="a1g-brand-mark"><Compass aria-hidden="true" /></span><span>ATHAR</span></div>
          <div className="a1g-top-meta">Petra · Journey planner</div>
        </header>

        <section className="a1g-intro" aria-labelledby="a1g-title">
          <div>
            <div className="a1g-kicker">01 &nbsp; Your visit</div>
            <h1 id="a1g-title">Begin with the shape<br />of your <em>day.</em></h1>
          </div>
          <div className="a1g-intro-side">
            <p>Time, interests and budget give ATHAR the constraints to shape a personal heritage journey. One considered decision at a time.</p>
            <div className="a1g-photo-note"><span />Planning for Petra, Jordan</div>
            <div className="a1g-sample-stamp">Selected values · prototype sample</div>
          </div>
        </section>

        <form onSubmit={handleSubmit} noValidate>
          <div className="a1g-workspace">
            <aside className="a1g-steps" aria-label="Planner steps">
              <p className="a1g-steps-heading">Your planning sequence</p>
              <nav className="a1g-step-list" aria-label="Edit a planning step">
                {stepTitles.map((title, index) => (
                  <button
                    className={`a1g-step-link${step === index ? " is-current" : ""}${step > index ? " is-complete" : ""}`}
                    type="button"
                    key={title}
                    aria-current={step === index ? "step" : undefined}
                    onClick={() => setStep(index)}
                  >
                    <span className="a1g-step-num">0{index + 1}</span>
                    <span className="a1g-step-label">{title}<small>{stepSummaries[index]}</small></span>
                  </button>
                ))}
              </nav>
              <figure className="a1g-aside-photo">
                <img src="/__mockup/images/petra-planner.png" alt="Petra sandstone landscape" />
                <figcaption className="a1g-photo-caption">Petra · landscape study</figcaption>
              </figure>
            </aside>

            <section className="a1g-step-content a1g-animate" aria-live="polite" key={step}>
              <div className="a1g-current-meta"><span>{progressLabel}</span><span>{stepTitles[step]}</span></div>
              <h2>{["Where will you go?", "Who is visiting?", "When will you be there?", "What draws you in?", "What is your budget?"][step]}</h2>
              <p className="a1g-step-description">{currentDescription}</p>

              {step === 0 && (
                <fieldset className="a1g-fieldset">
                  <legend className="a1g-legend">Destination</legend>
                  <div className="a1g-choice-grid destination">
                    {destinations.map((item) => {
                      const enabled = item.status === "pilot";
                      return (
                        <label className={`a1g-choice${destination === item.slug ? " selected" : ""}${!enabled ? " disabled" : ""}`} key={item.slug}>
                          <input type="radio" name="destination" value={item.slug} disabled={!enabled} checked={destination === item.slug} onChange={() => updateValue(setDestination, item.slug)} />
                          <span className="a1g-choice-copy">{item.name}<small>{enabled ? "Available for planning" : "Coming soon"}</small></span>
                          {!enabled && <span className="a1g-coming">Unavailable</span>}
                        </label>
                      );
                    })}
                  </div>
                  {errors.destination && <p className="a1g-error" role="alert">{errors.destination}</p>}
                </fieldset>
              )}

              {step === 1 && (
                <>
                  <fieldset className="a1g-fieldset">
                    <legend className="a1g-legend">Visitor category</legend>
                    <div className="a1g-choice-grid two">
                      {visitorCategories.map((category) => (
                        <label className={`a1g-choice${visitorCategory === category.value ? " selected" : ""}`} key={category.value}>
                          <input type="radio" name="visitor-category" value={category.value} checked={visitorCategory === category.value} onChange={() => changeVisitor(category.value)} />
                          <span className="a1g-choice-copy">{category.label}</span>
                        </label>
                      ))}
                    </div>
                    {errors.visitorCategory && <p className="a1g-error" role="alert">{errors.visitorCategory}</p>}
                  </fieldset>
                  {visitorCategory === "international" && (
                    <section className="a1g-eligibility" aria-labelledby="a1g-eligibility-title">
                      <h3 className="a1g-eligibility-heading" id="a1g-eligibility-title">A few details for eligibility</h3>
                      <p className="a1g-eligibility-intro">Asked in sequence. Your answer helps clarify the visitor category; it does not create a price estimate.</p>
                      {eligibilityQuestions.map((id) => {
                        const copy = eligibilityQuestionCopy[id];
                        return (
                          <div className="a1g-question" key={id}>
                            <div className="a1g-question-text">{copy.question}{copy.hint && <span className="a1g-question-hint">{copy.hint}</span>}</div>
                            <div className="a1g-answer" role="group" aria-label={copy.question}>
                              {(["yes", "no"] as const).map((answer) => (
                                <label key={answer}>
                                  <input type="radio" name={`eligibility-${id}`} value={answer} checked={eligibility[id] === answer} onChange={() => answerEligibility(id, answer)} />
                                  <span>{answer === "yes" ? "Yes" : "No"}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </section>
                  )}
                </>
              )}

              {step === 2 && (
                <div className="a1g-fields">
                  <div className="a1g-control-grid">
                    <div className="a1g-control">
                      <label htmlFor="a1g-date">Visit date</label>
                      <input className="a1g-input" id="a1g-date" type="date" min={toISODate(new Date())} value={visitDate} onChange={(event) => updateValue(setVisitDate, event.target.value)} aria-invalid={Boolean(errors.visitDate)} />
                      {errors.visitDate && <p className="a1g-error" role="alert">{errors.visitDate}</p>}
                    </div>
                    <div className="a1g-control">
                      <label htmlFor="a1g-time">Start time</label>
                      <input className="a1g-input" id="a1g-time" type="time" step={60} value={startTime} onChange={(event) => updateValue(setStartTime, event.target.value)} aria-invalid={Boolean(errors.startTime)} aria-describedby="a1g-time-hint" />
                      <p className="a1g-hint" id="a1g-time-hint">Local time at Petra · Asia/Amman</p>
                      {errors.startTime && <p className="a1g-error" role="alert">{errors.startTime}</p>}
                    </div>
                  </div>
                  <fieldset className="a1g-fieldset">
                    <legend className="a1g-legend">Available time</legend>
                    <div className="a1g-duration">
                      {availableTimePresets.map((minutes) => (
                        <label className={`a1g-choice${availableMinutes === String(minutes) ? " selected" : ""}`} key={minutes}>
                          <input type="radio" name="available-time" value={minutes} checked={availableMinutes === String(minutes)} onChange={() => updateValue(setAvailableMinutes, String(minutes))} />
                          <span className="a1g-choice-copy">{durationChoice(minutes)}</span>
                        </label>
                      ))}
                      <label className={`a1g-choice${availableMinutes === "custom" ? " selected" : ""}`}>
                        <input type="radio" name="available-time" value="custom" checked={availableMinutes === "custom"} onChange={() => updateValue(setAvailableMinutes, "custom")} />
                        <span className="a1g-choice-copy">Custom</span>
                      </label>
                    </div>
                    {availableMinutes === "custom" && (
                      <div className="a1g-time-inline">
                        <div className="a1g-control a1g-custom-control">
                          <label htmlFor="a1g-custom-hours">Custom duration in hours</label>
                          <input className="a1g-input" id="a1g-custom-hours" type="number" inputMode="decimal" min={AVAILABLE_MINUTES_MIN / 60} max={AVAILABLE_MINUTES_MAX / 60} step={0.5} value={customHours} onChange={(event) => { setCustomHours(event.target.value); setSubmitted(false); }} aria-describedby="a1g-custom-hint" />
                        </div>
                        <p className="a1g-hint" id="a1g-custom-hint">Between {formatDuration(AVAILABLE_MINUTES_MIN)} and {formatDuration(AVAILABLE_MINUTES_MAX)}, in half-hour steps.</p>
                      </div>
                    )}
                    {errors.availableMinutes && <p className="a1g-error" role="alert">{errors.availableMinutes}</p>}
                  </fieldset>
                </div>
              )}

              {step === 3 && (
                <fieldset className="a1g-fieldset">
                  <legend className="a1g-legend">Select all that apply</legend>
                  <div className="a1g-check-grid">
                    {interestOptions.map((interest) => (
                      <label className={`a1g-choice${interests.includes(interest.value) ? " selected" : ""}`} key={interest.value}>
                        <input type="checkbox" name="interests" value={interest.value} checked={interests.includes(interest.value)} onChange={(event) => { toggleInterest(interest.value, event.target.checked); setSubmitted(false); }} />
                        <span className="a1g-choice-copy">{interest.label}</span>
                      </label>
                    ))}
                  </div>
                  {errors.interests && <p className="a1g-error" role="alert">{errors.interests}</p>}
                </fieldset>
              )}

              {step === 4 && (
                <div className="a1g-fields">
                  <div className="a1g-control">
                    <label htmlFor="a1g-budget">Budget (JOD)</label>
                    <input className="a1g-input" id="a1g-budget" type="number" inputMode="decimal" min={0} step="any" placeholder="Enter your amount" value={budgetJOD} onChange={(event) => updateValue(setBudgetJOD, event.target.value)} aria-invalid={Boolean(errors.budgetJOD)} />
                    <p className="a1g-hint">The amount you plan to spend, entered by you. No prices are estimated here.</p>
                    {errors.budgetJOD && <p className="a1g-error" role="alert">{errors.budgetJOD}</p>}
                  </div>
                  {showValidation && errors.budgetJOD && (
                    <div className="a1g-error-box" role="alert">Validation preview · {errors.budgetJOD} Correct the amount to continue. The other sample inputs remain saved.</div>
                  )}
                </div>
              )}

              <div className="a1g-step-actions">
                <button className="a1g-back" type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft aria-hidden="true" size={14} /> &nbsp;Back</button>
                {step < 4 ? (
                  <button className="a1g-button" type="button" onClick={() => setStep((value) => Math.min(4, value + 1))}>Continue <ArrowRight aria-hidden="true" /></button>
                ) : (
                  <button className="a1g-button" type="submit">Generate My Journey <ArrowRight aria-hidden="true" /></button>
                )}
              </div>
              {submitted && <p className="a1g-feedback" role="status">Your preferences are valid in this prototype. No journey has been generated.</p>}
              {attempted && !validation.ok && Object.keys(errors).length > 0 && step !== 4 && (
                <p className="a1g-error" role="status">A required field needs attention in this step before continuing.</p>
              )}
            </section>
          </div>
        </form>

        <footer className="a1g-footer">
          <span><strong>ATHAR</strong> · PLANNER DESIGN CONCEPT</span>
          <span>Editorial pacing · one decision at a time</span>
          <button className="a1g-review" type="button" onClick={previewError}>Show validation example</button>
        </footer>
      </div>
    </main>
  );
}
