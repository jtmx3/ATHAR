"use client";

import Image from "next/image";
import { useLocale } from "@/lib/i18n/locale-context";
import { t, type UIStringKey } from "@/lib/i18n/translations";

type ViewSymbolKind = "timeline" | "route" | "heritage" | "3d";

const VIEW_ITEMS: readonly {
  index: string;
  symbol: ViewSymbolKind;
  titleKey: UIStringKey;
  descKey: UIStringKey;
}[] = [
  { index: "01", symbol: "timeline", titleKey: "homeViewTimelineTitle", descKey: "homeViewTimelineDesc" },
  { index: "02", symbol: "route", titleKey: "homeViewRouteTitle", descKey: "homeViewRouteDesc" },
  { index: "03", symbol: "heritage", titleKey: "homeViewHeritageTitle", descKey: "homeViewHeritageDesc" },
  { index: "04", symbol: "3d", titleKey: "homeView3dTitle", descKey: "homeView3dDesc" },
];

function ViewSymbol({ symbol }: { symbol: ViewSymbolKind }) {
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
  const { locale } = useLocale();
  return (
    <section aria-labelledby="journey-views-heading" className="home-views">
      <div className="home-views-heading">
        <div>
          <p className="home-kicker">{t(locale, "homeViewsKicker")}</p>
          <h2 id="journey-views-heading">
            {t(locale, "homeViewsLine1")}
            <br />
            <em>{t(locale, "homeViewsLine2")}</em>
          </h2>
        </div>
        <p>{t(locale, "homeViewsSubtitle")}</p>
      </div>
      <ul className="home-view-list">
        {VIEW_ITEMS.map((view) => (
          <li key={view.index} className="home-view">
            <span className="home-view-index" aria-hidden="true">
              {view.index}
            </span>
            <ViewSymbol symbol={view.symbol} />
            <div>
              <h3 className="home-view-title">{t(locale, view.titleKey)}</h3>
              <p>{t(locale, view.descKey)}</p>
            </div>
            <span className="home-view-tag">{t(locale, "homeStaticPreview")}</span>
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
          <span>{t(locale, "homeStagePilot")}</span>
          <b>{t(locale, "homeLayeredSandstone")}</b>
        </figcaption>
      </figure>
    </section>
  );
}
