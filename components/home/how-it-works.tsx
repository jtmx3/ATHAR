import { ArrowRightIcon, CompassIcon } from "lucide-react";
import { exampleRouteShort, visitInputs } from "@/components/home/home-preview";

/** Flow strip: your visit → ATHAR Journey Engine → your Petra journey. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="home-flow">
      <h2 id="how-it-works-heading" className="sr-only">
        How ATHAR works
      </h2>
      <div className="home-flow-side">
        <p className="home-flow-kicker">
          <span>01</span> YOUR VISIT
        </p>
        <ul className="home-flow-values" aria-label="What you tell ATHAR">
          {visitInputs.map((input) => (
            <li key={input}>{input}</li>
          ))}
        </ul>
      </div>
      <div className="home-flow-connector" aria-hidden="true">
        <span>your details</span>
        <i>
          <ArrowRightIcon />
        </i>
      </div>
      <div className="home-engine">
        <CompassIcon className="home-engine-mark" strokeWidth={1.1} aria-hidden="true" />
        <p className="home-engine-word">ATHAR</p>
        <p className="home-engine-caption">JOURNEY ENGINE</p>
      </div>
      <div className="home-flow-connector" aria-hidden="true">
        <span>becomes</span>
        <i>
          <ArrowRightIcon />
        </i>
      </div>
      <div className="home-flow-side">
        <p className="home-flow-kicker">
          <span>02</span> YOUR PETRA JOURNEY <small>ILLUSTRATIVE EXAMPLE</small>
        </p>
        <p className="home-flow-route">
          {exampleRouteShort.map((name, i) => (
            <span key={name}>
              {i > 0 && <em aria-label="then"> → </em>}
              {name}
            </span>
          ))}
        </p>
        <p className="home-flow-disclaimer">
          Illustrative journey order—not a geographic walking route.
        </p>
      </div>
    </section>
  );
}
