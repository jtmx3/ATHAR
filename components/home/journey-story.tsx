import { exampleStops } from "@/components/home/home-preview";

export function JourneyStory() {
  return (
    <section aria-labelledby="journey-story-heading" className="home-story" id="journey">
      <div className="home-story-intro">
        <p className="home-kicker">
          YOUR PETRA JOURNEY <span aria-hidden="true">·</span> ILLUSTRATIVE EXAMPLE
        </p>
        <h2 id="journey-story-heading">
          A route is a story
          <br />
          with room to breathe.
        </h2>
        <p>
          ATHAR turns the places that match your visit into an ordered sequence
          you can follow. The stops below are an illustrative example, not a
          generated journey.
        </p>
      </div>
      <ol className="home-stops">
        {exampleStops.map((stop) => (
          <li key={stop.number} className="home-stop">
            <div className="home-stop-rule" aria-hidden="true">
              <span>{stop.number}</span>
              <i />
            </div>
            <p className="home-stop-kind">EXAMPLE STOP</p>
            <h3>{stop.name}</h3>
            <p>{stop.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
