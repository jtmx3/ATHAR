import Image from "next/image";
import { journeyViews } from "@/components/home/home-preview";

type ViewSymbol = (typeof journeyViews)[number]["symbol"];

function ViewSymbol({ symbol }: { symbol: ViewSymbol }) {
  switch (symbol) {
    case "timeline":
      return (
        <span className="home-view-symbol is-timeline" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      );
    case "route":
      return (
        <span className="home-view-symbol is-route" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      );
    case "heritage":
      return (
        <span className="home-view-symbol is-heritage" aria-hidden="true">
          <span>هـ</span>
        </span>
      );
    case "3d":
      return (
        <span className="home-view-symbol is-3d" aria-hidden="true">
          <span>3</span>
          <i />
        </span>
      );
  }
}

export function JourneyViews() {
  return (
    <section aria-labelledby="journey-views-heading" className="home-views">
      <div className="home-views-heading">
        <div>
          <p className="home-kicker">A JOURNEY, SEEN FOUR WAYS</p>
          <h2 id="journey-views-heading">
            One personal route.
            <br />
            <em>More ways to understand it.</em>
          </h2>
        </div>
        <p>
          Static previews of existing ATHAR capabilities. Your journey result
          brings these views together.
        </p>
      </div>
      <ul className="home-view-list">
        {journeyViews.map((view) => (
          <li key={view.index} className="home-view">
            <span className="home-view-index" aria-hidden="true">
              {view.index}
            </span>
            <ViewSymbol symbol={view.symbol} />
            <div>
              <h3 className="home-view-title">{view.title}</h3>
              <p>{view.description}</p>
            </div>
            <span className="home-view-tag">STATIC PREVIEW</span>
          </li>
        ))}
      </ul>
      <figure className="home-views-image">
        <Image
          src="/images/petra-sandstone.png"
          alt="Rose-coloured sandstone walls rising toward a strip of sky"
          fill
          sizes="(max-width: 720px) 100vw, 22vw"
          className="home-views-photo"
        />
        <figcaption>
          <span>PETRA PILOT</span>
          <b>Layered sandstone.</b>
        </figcaption>
      </figure>
    </section>
  );
}
