import { ArrowRightIcon } from "lucide-react";
import { interestOptions } from "@/types/journey";
import { availableTimeOptions } from "@/components/home/home-preview";

/**
 * Final call to action. A plain GET form that hands the chosen details to
 * /plan, which already reads these search parameters as its initial values.
 * Nothing is validated or generated here; the planner remains the source of
 * truth for validation and journey building.
 */
export function Distinction() {
  return (
    <section aria-labelledby="visit-heading" className="home-visit" id="visit">
      <div className="home-visit-heading">
        <p className="home-kicker">
          YOUR VISIT <span aria-hidden="true">·</span> JOURNEY PLANNER
        </p>
        <h2 id="visit-heading">Start with what matters to you.</h2>
        <p>
          Choose a few details now and continue in the planner, where ATHAR
          builds your Petra journey.
        </p>
      </div>
      <form action="/plan" method="get" className="home-inputs">
        <input type="hidden" name="destination" value="petra" />
        <div className="home-input">
          <label htmlFor="home-date">Date</label>
          <input id="home-date" name="date" type="date" />
        </div>
        <div className="home-input">
          <label htmlFor="home-start">Start time</label>
          <input id="home-start" name="startTime" type="time" />
        </div>
        <div className="home-input">
          <label htmlFor="home-available">Available time</label>
          <select id="home-available" name="availableMinutes" defaultValue="">
            <option value="">Choose</option>
            {availableTimeOptions.map((option) => (
              <option key={option.minutes} value={option.minutes}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="home-input">
          <label htmlFor="home-interest">Interests</label>
          <select id="home-interest" name="interests" defaultValue="">
            <option value="">Choose</option>
            {interestOptions.map((interest) => (
              <option key={interest.value} value={interest.value}>
                {interest.label}
              </option>
            ))}
          </select>
        </div>
        <div className="home-input">
          <label htmlFor="home-budget">Budget (JOD)</label>
          <input
            id="home-budget"
            name="budgetJOD"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder="e.g. 50"
          />
        </div>
        <button type="submit" className="home-button-primary">
          Plan My Journey
          <ArrowRightIcon aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
