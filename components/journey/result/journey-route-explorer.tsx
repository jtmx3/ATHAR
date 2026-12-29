"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightIcon, BookOpenIcon, CompassIcon, ChevronDownIcon, ExternalLinkIcon, FootprintsIcon, MapIcon, MapPinIcon, SquareIcon, Volume2Icon } from "lucide-react";
import { interestLabel } from "@/lib/journey/engine/scoring";
import type { AccessRoute, JourneyStop } from "@/lib/journey/engine/types";
import { type StopInterpretation } from "@/lib/journey/interpretation";
import { buildJourney3DViewModel } from "@/lib/journey/spatial/journey-3d-view-model";
import { buildJourneyMapModel } from "@/lib/journey/spatial/journey-map-model";
import type { JourneySpatialView } from "@/lib/journey/spatial/journey-spatial-view";
import { buildCinematicSequence } from "@/lib/journey/three/cinematic-playback";
import { getGoogleMapsPlaceUrl } from "@/lib/journey/three/petra-vr-panoramas";
import { isVoiceGuideSupported, playLandmarkAudio, stopVoiceGuide } from "@/lib/journey/three/voice-guide";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedConfidence,
  formatLocalizedMinutes,
  formatLocalizedStopCountWord,
  getLocalizedInterest,
  getLocalizedPoiFacts,
  getLocalizedPoiName,
  getLocalizedPoiStory,
  localizeEntryLabel,
  localizeOperatingAccess,
  localizeSelectionReason,
  t,
} from "@/lib/i18n/translations";
import type { DataConfidence, POIId } from "@/lib/journey/types";
import type { MapStopDetail } from "../map/journey-leaflet-map";
import { JourneyMapPanel } from "../map/journey-map-panel";
import { JourneyThreePanel } from "../three/journey-three-panel";
import { formatClock, type POINameLookup } from "./format";
import { JourneyTimeline } from "./journey-timeline";
import { StopInterpretationSection } from "./stop-interpretation";

/** Presentation-only sequence derived from the engine's ordered stops; nothing is re-ranked or re-timed. */
type RouteItem =
  | { kind: "entry"; key: string }
  | { kind: "access"; key: string; to: JourneyStop }
  | { kind: "stop"; key: string; stop: JourneyStop }
  | { kind: "travel"; key: string; from: JourneyStop; to: JourneyStop };

export type JourneyRouteEntry = {
  label: string | null;
  startTime: string;
  waitMinutes: number;
  access: AccessRoute | null;
};

const pad = (order: number) => String(order).padStart(2, "0");

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function reveal(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" }));
}

export function JourneyRouteExplorer({
  entry,
  stops,
  names,
  spatialView,
  interpretations,
  visitDurationConfidence,
}: {
  entry: JourneyRouteEntry;
  stops: JourneyStop[];
  names: POINameLookup;
  spatialView: JourneySpatialView | null;
  interpretations: Record<POIId, StopInterpretation>;
  visitDurationConfidence: Record<POIId, DataConfidence>;
}) {
  const { locale, dir } = useLocale();
  const nameOf = useCallback(
    (stop: JourneyStop) => getLocalizedPoiName(locale, stop.poiId, names[stop.poiId] ?? `Stop ${stop.order}`),
    [locale, names],
  );
  const entryLabel = localizeEntryLabel(locale, entry.label);
  const first = stops[0];

  const items = useMemo<RouteItem[]>(() => {
    const list: RouteItem[] = [{ kind: "entry", key: "entry" }];
    stops.forEach((stop, index) => {
      if (index === 0) list.push({ kind: "access", key: "access", to: stop });
      else list.push({ kind: "travel", key: `travel-${stop.poiId}`, from: stops[index - 1], to: stop });
      list.push({ kind: "stop", key: `stop-${stop.poiId}`, stop });
    });
    return list;
  }, [stops]);

  const [selectedKey, setSelectedKey] = useState("entry");
  const [manualSelectionVersion, setManualSelectionVersion] = useState(0);
  const [heritageOpen, setHeritageOpen] = useState(false);
  const [threeOpen, setThreeOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [playingPoiId, setPlayingPoiId] = useState<POIId | null>(null);
  const selected = items.find((item) => item.key === selectedKey) ?? items[0];
  const selectedPoiId = selected.kind === "stop" ? selected.stop.poiId : null;
  const heritageStop = selected.kind === "stop" ? selected.stop : selected.kind === "travel" || selected.kind === "access" ? selected.to : first;

  useEffect(() => {
    stopVoiceGuide();
    const id = window.requestAnimationFrame(() => setPlayingPoiId(null));
    return () => {
      window.cancelAnimationFrame(id);
      stopVoiceGuide();
    };
  }, [selectedPoiId, locale]);

  const togglePoiAudio = useCallback((poiId: POIId, fallbackName: string) => {
    if (playingPoiId === poiId) {
      stopVoiceGuide();
      setPlayingPoiId(null);
      return;
    }
    if (!isVoiceGuideSupported()) return;
    setPlayingPoiId(poiId);
    playLandmarkAudio(poiId, getLocalizedPoiStory(locale, poiId, fallbackName), locale, () => setPlayingPoiId(null));
  }, [locale, playingPoiId]);

  const mapModel = useMemo(() => (spatialView ? buildJourneyMapModel(spatialView) : null), [spatialView]);
  const threeModel = useMemo(() => (spatialView ? buildJourney3DViewModel(spatialView) : null), [spatialView]);
  const threeAvailable = Boolean(threeModel && buildCinematicSequence(threeModel).length);
  const placedIn3D = useMemo(() => new Set(threeModel?.stops.map((stop) => stop.poiId) ?? []), [threeModel]);
  const allStopIds = useMemo(() => new Set(stops.map((stop) => stop.poiId)), [stops]);
  const mapDetails = useMemo<Record<POIId, MapStopDetail>>(
    () => Object.fromEntries(stops.map((stop) => [stop.poiId, {
      name: nameOf(stop),
      timeLabel: `${formatClock(stop.visitStartTime)}–${formatClock(stop.departureTime)}`,
      durationLabel: `${t(locale, "jrVisitWord")} ${formatLocalizedMinutes(locale, stop.visitMinutes)}`,
    }])),
    [stops, nameOf, locale],
  );

  const selectKey = useCallback((key: string) => {
    setSelectedKey(key);
    setManualSelectionVersion((version) => version + 1);
    if (window.matchMedia("(max-width: 759px)").matches) reveal("jr-inspector");
  }, []);
  const selectPoi = useCallback((poiId: POIId) => {
    setSelectedKey(`stop-${poiId}`);
    setManualSelectionVersion((version) => version + 1);
  }, []);
  const openThreeFor = (stop: JourneyStop | null) => {
    if (stop) selectPoi(stop.poiId);
    setThreeOpen(true);
    reveal("jr-3d");
  };
  const openHeritage = () => {
    if (heritageStop) setSelectedKey(`stop-${heritageStop.poiId}`);
    setHeritageOpen(true);
    reveal("jr-heritage");
  };

  const n = Math.max(stops.length, 1);
  const anchors = [{ x: 9, y: 68 }, ...stops.map((_, index) => ({ x: 9 + ((index + 1) * 82) / n, y: index % 2 === 0 ? 34 : 64 }))];
  const path = anchors.reduce((d, point, index) => {
    if (index === 0) return `M ${point.x * 10} ${point.y}`;
    const prev = anchors[index - 1];
    const dx = ((point.x - prev.x) * 10) / 2;
    return `${d} C ${prev.x * 10 + dx} ${prev.y} ${point.x * 10 - dx} ${point.y} ${point.x * 10} ${point.y}`;
  }, "");
  const midpoint = (index: number) => ({ x: (anchors[index - 1].x + anchors[index].x) / 2, y: (anchors[index - 1].y + anchors[index].y) / 2 });
  const position = (item: RouteItem) => {
    if (item.kind === "entry") return anchors[0];
    if (item.kind === "stop") return anchors[item.stop.order];
    return midpoint(item.to.order);
  };
  const trackMin = 180 + stops.length * 165;

  return (
    <>
      <section className="jr-rail" aria-label={t(locale, "jrCurrentStart")}>
        <div className="jr-rail-place">
          <small>{t(locale, "jrCurrentStart")}</small>
          <b>{entryLabel}</b>
          <span>{t(locale, "jrStartPrefix")} <span dir="ltr">{entry.startTime}</span>{entry.label ? ` · ${t(locale, "jrEntryNotNumbered")}` : ""}</span>
        </div>
        <ArrowRightIcon aria-hidden="true" className="jr-rail-arrow icon-directional" />
        <div className="jr-rail-place">
          <small>{t(locale, "jrNextVisit")} · {first ? pad(first.order) : "—"}</small>
          <b>{first ? nameOf(first) : t(locale, "jrNoVisitStop")}</b>
          <span>{first ? <>{t(locale, "jrVisitWord")} <span dir="ltr">{formatClock(first.visitStartTime)}–{formatClock(first.departureTime)}</span></> : ""}</span>
        </div>
        <div className="jr-progression" aria-label={t(locale, "jrOrderedProgression")}>
          <small>{t(locale, "jrOrderedProgression")}</small>
          <div aria-hidden="true">
            <i className="jr-progression-entry" />{t(locale, "entryShort")}
            {(stops.length > 6 ? [stops[0], null, stops[stops.length - 1]] : stops).map((stop, index) => (
              <span key={stop?.poiId ?? `gap-${index}`}><i />{stop ? pad(stop.order) : "…"}</span>
            ))}
          </div>
        </div>
        <nav className="jr-view-links" aria-label={t(locale, "siteNavigation")}>
          <a href="#jr-route">{t(locale, "jrNavRoute")}</a>
          <a href="#jr-order" onClick={() => setOrderOpen(true)}>{t(locale, "jrNavOrder")}</a>
          <a href="#jr-emergency">{t(locale, "navEmergency")}</a>
          <a href="#jr-planning">{t(locale, "jrNavDetails")}</a>
        </nav>
      </section>

      <section className="jr-route-section" id="jr-route" aria-labelledby="jr-route-heading">
        <div className="jr-section-heading">
          <div>
            <p className="jr-eyebrow">01 <i aria-hidden="true" /> {t(locale, "jrRouteOverview")}</p>
            <h2 id="jr-route-heading">{t(locale, "jrFromEntryHeading")}</h2>
          </div>
          <p className="jr-schematic-note"><MapIcon aria-hidden="true" /> {t(locale, "jrJourneySequence")}<br /><b>{t(locale, "jrNotTurnByTurn")}</b></p>
        </div>
        <div className="jr-route-stage">
          <div className="jr-route-scroll">
            <div className="jr-route-track" style={{ "--track-min": `${trackMin}px` } as React.CSSProperties}>
              <div className="jr-topo" aria-hidden="true" />
              <p className="jr-art-label" aria-hidden="true">{t(locale, "jrOrderNotGeo")}</p>
              <svg className="jr-route-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="jr-route-under" d={path} vectorEffect="non-scaling-stroke" />
                <path className="jr-route-line" d={path} vectorEffect="non-scaling-stroke" />
              </svg>
              <ol className="jr-route-list" aria-label={t(locale, "jrJourneySequence")}>
                {items.map((item) => {
                  const { x, y } = position(item);
                  const active = item.key === selected.key;
                  const style = { "--x": `${x}%`, "--y": `${y}%` } as React.CSSProperties;
                  const side = y < 50 ? "is-high" : "is-low";
                  return (
                    <li key={item.key} className={`jr-node jr-node--${item.kind} ${side} ${active ? "is-active" : ""}`} style={style}>
                      <button type="button" aria-pressed={active} onClick={() => selectKey(item.key)} aria-label={nodeLabel(locale, item, entryLabel, nameOf)}>
                        {item.kind === "entry" ? <>
                          <span className="jr-marker jr-marker--entry" aria-hidden="true" />
                          <span className="jr-node-copy"><small>{t(locale, "jrEntryNotStop")}</small><b>{entryLabel}</b><em>{t(locale, "jrStartPrefix")} <span dir="ltr">{entry.startTime}</span></em></span>
                        </> : item.kind === "access" ? <>
                          <span className="jr-marker jr-marker--access" aria-hidden="true"><FootprintsIcon /></span>
                          <span className="jr-node-copy"><small>{t(locale, "jrAccessUnnumbered")}</small><em>{formatLocalizedMinutes(locale, item.to.travelFromPreviousMinutes)} {t(locale, "jrWalkSuffix")}</em></span>
                        </> : item.kind === "travel" ? <>
                          <span className="jr-marker jr-marker--travel" aria-hidden="true" />
                          <span className="jr-node-copy"><small>{t(locale, "jrTravel")}</small><em>{formatLocalizedMinutes(locale, item.to.travelFromPreviousMinutes)} {t(locale, "jrWalkSuffix")}</em></span>
                        </> : <>
                          <span className="jr-marker jr-marker--stop" aria-hidden="true">{pad(item.stop.order)}</span>
                          <span className="jr-node-copy"><small>{t(locale, "jrVisitStop")}</small><b>{nameOf(item.stop)}</b><em dir="ltr">{formatClock(item.stop.visitStartTime)}–{formatClock(item.stop.departureTime)}</em></span>
                        </>}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="jr-art-legend" aria-hidden="true"><i className="jr-legend-stop" /> {t(locale, "jrNumberedVisit")} <i className="jr-legend-transit" /> {t(locale, "accessTransit")}</p>
            </div>
          </div>

          <aside className="jr-inspector" id="jr-inspector" aria-live="polite" aria-label={t(locale, "jrSelectedInspection")}>
            <p className="jr-inspector-top">{t(locale, "jrSelectedInspection")}</p>
            <Inspector item={selected} entry={entry} entryLabel={entryLabel} nameOf={nameOf} names={names} first={first} confidence={visitDurationConfidence} dir={dir} />
            {selected.kind === "stop" ? (
              <div className="jr-poi-infobox" role="region" aria-label={t(locale, "aboutLandmark")}>
                <div className="jr-poi-infobox-head">
                  <small>{t(locale, "aboutLandmark")}</small>
                  {isVoiceGuideSupported() ? (
                    <button
                      type="button"
                      className={`jr-poi-listen${playingPoiId === selected.stop.poiId ? " is-playing" : ""}`}
                      onClick={() => togglePoiAudio(selected.stop.poiId, nameOf(selected.stop))}
                    >
                      {playingPoiId === selected.stop.poiId ? <SquareIcon aria-hidden="true" /> : <Volume2Icon aria-hidden="true" />}
                      <span>{t(locale, playingPoiId === selected.stop.poiId ? "stopStory" : "listenHotspot")}</span>
                    </button>
                  ) : null}
                </div>
                <ul className="jr-poi-facts" aria-label={t(locale, "jrArchFactsLabel")}>
                  {getLocalizedPoiFacts(locale, selected.stop.poiId).map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                <p className="jr-poi-story">{getLocalizedPoiStory(locale, selected.stop.poiId, nameOf(selected.stop))}</p>
              </div>
            ) : null}
            <div className="jr-action-row">
              <button type="button" className="jr-action" onClick={openHeritage} disabled={!heritageStop}><BookOpenIcon aria-hidden="true" />{t(locale, "jrHeritageStory")}</button>
              {selected.kind === "stop" && getGoogleMapsPlaceUrl(selected.stop.poiId) ? (
                <a
                  href={getGoogleMapsPlaceUrl(selected.stop.poiId)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jr-action jr-action--maps"
                >
                  <ExternalLinkIcon aria-hidden="true" />
                  {t(locale, "openGoogleMaps")}
                </a>
              ) : null}
              {selected.kind === "stop" && !placedIn3D.has(selected.stop.poiId) ? (
                <span className="jr-action-note">{t(locale, "jrNoVrPlacement")}</span>
              ) : (
                <button type="button" className="jr-action" onClick={() => openThreeFor(selected.kind === "stop" ? selected.stop : null)} disabled={!threeAvailable}><CompassIcon aria-hidden="true" />{threeAvailable ? t(locale, "jrViewInVR") : t(locale, "jrVrUnavailable")}</button>
              )}
            </div>
          </aside>
        </div>
        <p className="jr-map-caption"><b>{t(locale, "jrSchematicTitle")}</b> {t(locale, "jrSchematicBody")}{stops.length > 3 ? <span className="jr-scroll-hint"> {t(locale, "jrScrollHintPrefix")} {stops.length} {formatLocalizedStopCountWord(locale, stops.length)}</span> : null}</p>
      </section>

      <section className="jr-secondary" aria-label={t(locale, "jrOrderedStopsSummary")}>
        <details className="jr-order" id="jr-order" open={orderOpen} onToggle={(event) => setOrderOpen(event.currentTarget.open)}>
          <summary>{t(locale, "jrOrderedStopsSummary")} <ChevronDownIcon aria-hidden="true" /></summary>
          <div className="jr-order-body">
            <JourneyTimeline
              entry={spatialView?.entry}
              stops={stops}
              names={names}
              interpretations={interpretations}
              selectedPoiId={selectedPoiId}
              locatableIds={allStopIds}
              onSelectStop={(poiId) => { selectPoi(poiId); reveal("jr-route"); }}
            />
          </div>
        </details>

        {heritageStop ? (
          <div className="jr-heritage" id="jr-heritage">
            <p className="jr-eyebrow">02 <i aria-hidden="true" /> {t(locale, "jrHeritageStory")}</p>
            <h3>{t(locale, "jrContextBesideStop")}</h3>
            <p className="jr-heritage-target">{pad(heritageStop.order)} · {nameOf(heritageStop)}</p>
            {interpretations[heritageStop.poiId]?.status === "known" ? (
              <>
                <button type="button" className="jr-link-button" aria-expanded={heritageOpen} onClick={() => setHeritageOpen((open) => !open)}>
                  <BookOpenIcon aria-hidden="true" />{t(locale, heritageOpen ? "jrCloseHeritage" : "jrOpenHeritage")}<ArrowRightIcon className="icon-directional" aria-hidden="true" />
                </button>
                {heritageOpen ? <div className="jr-heritage-story"><StopInterpretationSection interpretation={interpretations[heritageStop.poiId]} /></div> : null}
              </>
            ) : (
              <p className="jr-heritage-unknown">{t(locale, "jrUnknownInterpretation")}</p>
            )}
          </div>
        ) : null}
      </section>

      <section className="jr-3d-portal" id="jr-3d" aria-labelledby="jr-3d-heading">
        <div className="jr-portal-head">
          <div className="jr-portal-copy">
            <p className="jr-eyebrow">{t(locale, "jrSameJourney")} <i aria-hidden="true" /> {t(locale, "jrImmersiveVR")}</p>
            <h2 id="jr-3d-heading">{t(locale, "jrExploreTitleA")} <em>{t(locale, "jrExploreTitleB")}</em></h2>
            <p>{t(locale, "jrExploreBody")}</p>
          </div>
          <div className="jr-portal-actions">
            <button type="button" className="jr-portal-button" aria-expanded={threeOpen} onClick={() => setThreeOpen((open) => !open)} disabled={!threeAvailable}>
              <span>{!threeAvailable ? t(locale, "jrVrWalkthroughUnavailable") : t(locale, threeOpen ? "closeVR" : "exploreInVR")}</span><ArrowRightIcon className="icon-directional" aria-hidden="true" />
            </button>
            <button type="button" className="jr-link-button" aria-expanded={mapOpen} onClick={() => setMapOpen((open) => !open)}>
              <MapPinIcon aria-hidden="true" />{t(locale, mapOpen ? "jrCloseMapView" : "jrInspectOnMap")}
            </button>
          </div>
        </div>
        <div className="jr-portal-panel">
          <JourneyThreePanel
            model={threeModel}
            open={threeOpen}
            onOpenChange={setThreeOpen}
            hideIntro
            manualSelectionVersion={manualSelectionVersion}
            onCinematicSelectStop={(poiId) => setSelectedKey(`stop-${poiId}`)}
            selectedPoiId={selectedPoiId}
            onSelectStop={selectPoi}
            onResetView={() => setSelectedKey("entry")}
          />
        </div>
        {mapOpen ? (
          <div className="jr-portal-panel jr-map-panel">
            <JourneyMapPanel model={mapModel} details={mapDetails} selectedPoiId={selectedPoiId} onSelectStop={selectPoi} />
          </div>
        ) : null}
      </section>
    </>
  );
}

function nodeLabel(locale: "en" | "ar" | "fr", item: RouteItem, entryLabel: string, nameOf: (stop: JourneyStop) => string) {
  if (item.kind === "entry") {
    if (locale === "ar") return `استعراض مدخل الرحلة: ${entryLabel}، غير مرقّم كمحطة`;
    if (locale === "fr") return `Inspecter l'entrée du parcours : ${entryLabel}, étape non numérotée`;
    return `Inspect journey entry: ${entryLabel}, not a numbered stop`;
  }
  if (item.kind === "access") {
    const mins = formatLocalizedMinutes(locale, item.to.travelFromPreviousMinutes);
    if (locale === "ar") return `استعراض الدخول إلى المحطة 1، ${nameOf(item.to)}: مشي ${mins}`;
    if (locale === "fr") return `Inspecter l'accès vers l'étape 1, ${nameOf(item.to)} : ${mins} de marche`;
    return `Inspect access from entry to stop 1, ${nameOf(item.to)}: ${mins} walk`;
  }
  if (item.kind === "travel") {
    const mins = formatLocalizedMinutes(locale, item.to.travelFromPreviousMinutes);
    if (locale === "ar") return `استعراض الانتقال من المحطة ${item.from.order} إلى المحطة ${item.to.order}: مشي ${mins}`;
    if (locale === "fr") return `Inspecter le trajet de l'étape ${item.from.order} à ${item.to.order} : ${mins} de marche`;
    return `Inspect travel from stop ${item.from.order} to stop ${item.to.order}: ${mins} walk`;
  }
  if (locale === "ar") return `استعراض المحطة ${item.stop.order}، ${nameOf(item.stop)}، الزيارة من ${formatClock(item.stop.visitStartTime)} إلى ${formatClock(item.stop.departureTime)}`;
  if (locale === "fr") return `Inspecter l'étape ${item.stop.order}, ${nameOf(item.stop)}, visite de ${formatClock(item.stop.visitStartTime)} à ${formatClock(item.stop.departureTime)}`;
  return `Inspect stop ${item.stop.order}, ${nameOf(item.stop)}, visit ${formatClock(item.stop.visitStartTime)} to ${formatClock(item.stop.departureTime)}`;
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

function Inspector({ item, entry, entryLabel, nameOf, names, first, confidence, dir }: {
  item: RouteItem;
  entry: JourneyRouteEntry;
  entryLabel: string;
  nameOf: (stop: JourneyStop) => string;
  names: POINameLookup;
  first: JourneyStop | undefined;
  confidence: Record<POIId, DataConfidence>;
  dir: "ltr" | "rtl";
}) {
  const { locale } = useLocale();
  const arrow = dir === "rtl" ? "←" : "→";
  if (item.kind === "entry") {
    return <>
      <div className="jr-selected"><small>{t(locale, "jrEntryStart")}</small><h3>{entryLabel}</h3><p>{t(locale, "jrEntryNotStopLong")}</p></div>
      <dl className="jr-facts">
        <Fact label={t(locale, "jrJourneyStartTime")} value={<span dir="ltr">{entry.startTime}</span>} />
        {entry.waitMinutes > 0 ? <Fact label={t(locale, "jrWaitAtEntry")} value={formatLocalizedMinutes(locale, entry.waitMinutes)} /> : null}
        {first ? <Fact label={t(locale, "jrNextVisit")} value={`${pad(first.order)} · ${nameOf(first)}`} /> : null}
        {first ? <Fact label={t(locale, "jrAccessToFirst")} value={formatLocalizedMinutes(locale, first.travelFromPreviousMinutes)} /> : null}
      </dl>
    </>;
  }
  if (item.kind === "access") {
    const path = entry.access?.transitPath
      .map((vertex) => {
        if (!vertex.label) return t(locale, "jrUnresolvedLocation");
        if (vertex.label === item.to.poiId) return nameOf(item.to);
        const byId = getLocalizedPoiName(locale, vertex.label as POIId, "");
        if (byId) return byId;
        const matched = Object.entries(names).find(([, n]) => n === vertex.label);
        if (matched) return getLocalizedPoiName(locale, matched[0] as POIId, vertex.label);
        return localizeEntryLabel(locale, vertex.label);
      })
      .join(` ${arrow} `);
    return <>
      <div className="jr-selected"><small>{t(locale, "jrAccessTransitLabel")}</small><h3>{t(locale, "jrToPrefix")} {nameOf(item.to)}</h3><p>{t(locale, "jrTransitNotice")}</p></div>
      <dl className="jr-facts">
        <Fact label={t(locale, "jrWalkingTime")} value={formatLocalizedMinutes(locale, item.to.travelFromPreviousMinutes)} />
        {entry.access ? <Fact label={t(locale, "jrWalkingConfidence")} value={formatLocalizedConfidence(locale, entry.access.travelTimeConfidence)} /> : null}
        {path ? <Fact label={t(locale, "jrPathLabel")} value={path} /> : null}
        <Fact label={t(locale, "jrArriveLabel")} value={<span dir="ltr">{formatClock(item.to.arrivalTime)}</span>} />
      </dl>
    </>;
  }
  if (item.kind === "travel") {
    const via = item.to.routeFromPrevious?.poiPath.slice(1, -1).map((id) => getLocalizedPoiName(locale, id, names[id] ?? id)).filter(Boolean) ?? [];
    return <>
      <div className="jr-selected"><small>{t(locale, "jrTravelBetween")}</small><h3>{pad(item.from.order)} {arrow} {pad(item.to.order)}</h3><p>{nameOf(item.from)} {t(locale, "jrFromToWord")} {nameOf(item.to)}</p></div>
      <dl className="jr-facts">
        <Fact label={t(locale, "jrWalkingTime")} value={formatLocalizedMinutes(locale, item.to.travelFromPreviousMinutes)} />
        {via.length ? <Fact label={t(locale, "jrViaTransit")} value={via.join(", ")} /> : null}
        <Fact label={t(locale, "jrDepartLabel")} value={<span dir="ltr">{formatClock(item.from.departureTime)}</span>} />
        <Fact label={t(locale, "jrArriveLabel")} value={<span dir="ltr">{formatClock(item.to.arrivalTime)}</span>} />
      </dl>
    </>;
  }
  const { stop } = item;
  const matchedLabels = stop.matchedInterests.map((i) => getLocalizedInterest(locale, i, interestLabel(i)));
  return <>
    <div className="jr-selected"><small>{t(locale, "jrVisitStop")} · {pad(stop.order)}</small><h3><span>{pad(stop.order)}</span>{getLocalizedPoiName(locale, stop.poiId, nameOf(stop))}</h3><p>{localizeSelectionReason(locale, matchedLabels, stop.selectionReason)}</p></div>
    <dl className="jr-facts">
      <Fact label={t(locale, "jrVisitWord")} value={<span dir="ltr">{formatClock(stop.visitStartTime)}–{formatClock(stop.departureTime)}</span>} />
      <Fact label={t(locale, "jrVisitDuration")} value={`${formatLocalizedMinutes(locale, stop.visitMinutes)}${confidence[stop.poiId] ? ` · ${formatLocalizedConfidence(locale, confidence[stop.poiId])}` : ""}`} />
      <Fact label={t(locale, stop.order === 1 ? "jrTravelFromEntry" : "jrTravelFromPrev")} value={formatLocalizedMinutes(locale, stop.travelFromPreviousMinutes)} />
      {stop.waitBeforeVisitMinutes > 0 ? <Fact label={t(locale, "jrWaitForOpening")} value={formatLocalizedMinutes(locale, stop.waitBeforeVisitMinutes)} /> : null}
      {matchedLabels.length ? <Fact label={t(locale, "jrMatchesLabel")} value={matchedLabels.join(" · ")} /> : null}
      <Fact label={t(locale, "jrOpeningAccess")} value={localizeOperatingAccess(locale, stop.availability)} />
    </dl>
  </>;
}
