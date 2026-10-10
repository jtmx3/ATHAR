import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { confidenceCategories, exampleStops } from "@/components/home/home-preview";

const stopPositions = ["is-a", "is-b", "is-c"] as const;

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="home-hero">
      <div className="home-hero-copy">
        <p className="home-eyebrow home-reveal">
          PETRA <span aria-hidden="true">·</span> ATHAR PILOT
        </p>
        <h1 id="hero-heading" className="home-reveal-late">
          Don’t just visit Petra.
          <br />
          <em>Follow a journey</em>
          <br />
          built for you.
        </h1>
        <p className="home-hero-lede">
          Share your time, interests and budget. ATHAR checks your visit
          constraints to build an ordered Petra journey.
        </p>
        <div className="home-actions">
          <Link href="/plan" className="home-button-primary">
            Plan My Journey
            <ArrowRightIcon aria-hidden="true" />
          </Link>
          <Link href="/destinations/petra" className="home-button-text">
            Explore Petra
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </div>
        <p className="home-hero-note">
          <span className="home-dot" aria-hidden="true" />
          <span className="sr-only">Journey details are labelled </span>
          {confidenceCategories.join(" · ")}
        </p>
      </div>

      <figure className="home-stage">
        <Image
          src="/images/petra-sandstone.png"
          alt="Layered rose-coloured sandstone cliffs in warm afternoon light"
          fill
          priority
          sizes="(max-width: 720px) 100vw, 53vw"
          className="home-stage-image"
        />
        <div className="home-stage-shade" aria-hidden="true" />
        <p className="home-stage-caption" aria-hidden="true">
          <b>PETRA PILOT</b>
          JOURNEY CANVAS <span>·</span> ILLUSTRATIVE EXAMPLE
        </p>
        <svg
          className="home-stage-route"
          viewBox="0 0 760 554"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M87 149 C179 155 197 215 286 233 C375 250 420 224 478 303 C530 373 538 403 663 433" />
          <circle className="halo" cx="87" cy="149" r="10" />
          <circle className="dot" cx="87" cy="149" r="4" />
          <circle className="halo" cx="286" cy="233" r="10" />
          <circle className="dot" cx="286" cy="233" r="4" />
          <circle className="halo" cx="663" cy="433" r="10" />
          <circle className="dot" cx="663" cy="433" r="4" />
        </svg>
        <ol className="home-stage-stops" aria-label="Illustrative example journey order">
          {exampleStops.map((stop, i) => (
            <li key={stop.number} className={`home-stage-stop ${stopPositions[i]}`}>
              <span aria-hidden="true">{stop.number}</span>
              <b>{stop.name}</b>
              <small>EXAMPLE STOP</small>
            </li>
          ))}
        </ol>
        <figcaption className="home-stage-legend">
          <span className="home-dot" aria-hidden="true" />
          Illustrative journey order—not a geographic walking route.
        </figcaption>
      </figure>
    </section>
  );
}
