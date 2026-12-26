"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowRightIcon, BookOpenIcon, CompassIcon, ChevronDownIcon, FootprintsIcon, MapIcon, MapPinIcon } from "lucide-react";
import { interestLabel } from "@/lib/journey/engine/scoring";
import type { AccessRoute, JourneyStop } from "@/lib/journey/engine/types";
import { UNKNOWN_INTERPRETATION_MESSAGE, type StopInterpretation } from "@/lib/journey/interpretation";
import { buildJourney3DViewModel } from "@/lib/journey/spatial/journey-3d-view-model";
import { buildJourneyMapModel } from "@/lib/journey/spatial/journey-map-model";
import type { JourneySpatialView } from "@/lib/journey/spatial/journey-spatial-view";
import { buildCinematicSequence } from "@/lib/journey/three/cinematic-playback";
import type { DataConfidence, POIId } from "@/lib/journey/types";
import type { MapStopDetail } from "../map/journey-leaflet-map";
import { JourneyMapPanel } from "../map/journey-map-panel";
import { JourneyThreePanel } from "../three/journey-three-panel";
import { formatClock, formatMinutes, formatOperatingAccess, type POINameLookup } from "./format";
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

const confidenceWord: Record<DataConfidence, string> = { verified: "Verified", estimated: "Estimated", demo: "Demo", unknown: "Unknown" };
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
  const nameOf = useCallback((stop: JourneyStop) => names[stop.poiId] ?? `Stop ${stop.order}`, [names]);
  const entryLabel = entry.label ?? "Journey start";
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
  const selected = items.find((item) => item.key === selectedKey) ?? items[0];
  const selectedPoiId = selected.kind === "stop" ? selected.stop.poiId : null;
  const heritageStop = selected.kind === "stop" ? selected.stop : selected.kind === "travel" || selected.kind === "access" ? selected.to : first;

  const mapModel = useMemo(() => (spatialView ? buildJourneyMapModel(spatialView) : null), [spatialView]);
  const threeModel = useMemo(() => (spatialView ? buildJourney3DViewModel(spatialView) : null), [spatialView]);
  const threeAvailable = Boolean(threeModel && buildCinematicSequence(threeModel).length);
  const placedIn3D = useMemo(() => new Set(threeModel?.stops.map((stop) => stop.poiId) ?? []), [threeModel]);
  const allStopIds = useMemo(() => new Set(stops.map((stop) => stop.poiId)), [stops]);
  const mapDetails = useMemo<Record<POIId, MapStopDetail>>(
    () => Object.fromEntries(stops.map((stop) => [stop.poiId, {
      name: nameOf(stop),
      timeLabel: `${formatClock(stop.visitStartTime)}–${formatClock(stop.departureTime)}`,
      durationLabel: `Visit ${formatMinutes(stop.visitMinutes)}`,
    }])),
    [stops, nameOf],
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
      <section className="jr-rail" aria-label="Journey start and next visit">
        <div className="jr-rail-place">
          <small>Current / start</small>
          <b>{entryLabel}</b>
          <span>Start {entry.startTime}{entry.label ? " · entry point, not a numbered stop" : ""}</span>
        </div>
        <ArrowRightIcon aria-hidden="true" className="jr-rail-arrow" />
        <div className="jr-rail-place">
          <small>Next visit · {first ? pad(first.order) : "—"}</small>
          <b>{first ? nameOf(first) : "No visit stop"}</b>
          <span>{first ? `Visit ${formatClock(first.visitStartTime)}–${formatClock(first.departureTime)}` : ""}</span>
        </div>
        <div className="jr-progression" aria-label={`Journey order: entry, then ${stops.length} numbered ${stops.length === 1 ? "visit" : "visits"}`}>
          <small>Ordered progression</small>
          <div aria-hidden="true">
            <i className="jr-progression-entry" />Entry
            {(stops.length > 6 ? [stops[0], null, stops[stops.length - 1]] : stops).map((stop, index) => (
              <span key={stop?.poiId ?? `gap-${index}`}><i />{stop ? pad(stop.order) : "…"}</span>
            ))}
          </div>
        </div>
        <nav className="jr-view-links" aria-label="Journey sections">
          <a href="#jr-route">Route</a>
          <a href="#jr-order" onClick={() => setOrderOpen(true)}>Order</a>
          <a href="#jr-planning">Details</a>
        </nav>
      </section>

      <section className="jr-route-section" id="jr-route" aria-labelledby="jr-route-heading">
        <div className="jr-section-heading">
          <div>
            <p className="jr-eyebrow">01 <i aria-hidden="true" /> Route overview</p>
            <h2 id="jr-route-heading">From entry to each visit.</h2>
          </div>
          <p className="jr-schematic-note"><MapIcon aria-hidden="true" /> Journey sequence<br /><b>Not turn-by-turn navigation</b></p>
        </div>
        <div className="jr-route-stage">
          <div className="jr-route-scroll">
            <div className="jr-route-track" style={{ "--track-min": `${trackMin}px` } as React.CSSProperties}>
              <div className="jr-topo" aria-hidden="true" />
              <p className="jr-art-label" aria-hidden="true">Order, not geography</p>
              <svg className="jr-route-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="jr-route-under" d={path} vectorEffect="non-scaling-stroke" />
                <path className="jr-route-line" d={path} vectorEffect="non-scaling-stroke" />
              </svg>
              <ol className="jr-route-list" aria-label="Ordered journey: entry, access and numbered visit stops">
                {items.map((item) => {
                  const { x, y } = position(item);
                  const active = item.key === selected.key;
                  const style = { "--x": `${x}%`, "--y": `${y}%` } as React.CSSProperties;
                  const side = y < 50 ? "is-high" : "is-low";
                  return (
                    <li key={item.key} className={`jr-node jr-node--${item.kind} ${side} ${active ? "is-active" : ""}`} style={style}>
                      <button type="button" aria-pressed={active} onClick={() => selectKey(item.key)} aria-label={nodeLabel(item, entryLabel, nameOf)}>
                        {item.kind === "entry" ? <>
                          <span className="jr-marker jr-marker--entry" aria-hidden="true" />
                          <span className="jr-node-copy"><small>Entry · not a stop</small><b>{entryLabel}</b><em>Start {entry.startTime}</em></span>
                        </> : item.kind === "access" ? <>
                          <span className="jr-marker jr-marker--access" aria-hidden="true"><FootprintsIcon /></span>
                          <span className="jr-node-copy"><small>Access · unnumbered</small><em>{formatMinutes(item.to.travelFromPreviousMinutes)} walk</em></span>
                        </> : item.kind === "travel" ? <>
                          <span className="jr-marker jr-marker--travel" aria-hidden="true" />
                          <span className="jr-node-copy"><small>Travel</small><em>{formatMinutes(item.to.travelFromPreviousMinutes)} walk</em></span>
                        </> : <>
                          <span className="jr-marker jr-marker--stop" aria-hidden="true">{pad(item.stop.order)}</span>
                          <span className="jr-node-copy"><small>Visit stop</small><b>{nameOf(item.stop)}</b><em>{formatClock(item.stop.visitStartTime)}–{formatClock(item.stop.departureTime)}</em></span>
                        </>}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="jr-art-legend" aria-hidden="true"><i className="jr-legend-stop" /> Numbered visit <i className="jr-legend-transit" /> Entry / transit</p>
            </div>
          </div>

          <aside className="jr-inspector" id="jr-inspector" aria-live="polite" aria-label="Selected for inspection">
            <p className="jr-inspector-top">Selected for inspection</p>
            <Inspector item={selected} entry={entry} entryLabel={entryLabel} nameOf={nameOf} names={names} first={first} confidence={visitDurationConfidence} />
            <div className="jr-action-row">
              <button type="button" className="jr-action" onClick={openHeritage} disabled={!heritageStop}><BookOpenIcon aria-hidden="true" />Heritage story</button>
              {selected.kind === "stop" && !placedIn3D.has(selected.stop.poiId) ? (
                <span className="jr-action-note">This stop has no VR placement yet</span>
              ) : (
                <button type="button" className="jr-action" onClick={() => openThreeFor(selected.kind === "stop" ? selected.stop : null)} disabled={!threeAvailable}><CompassIcon aria-hidden="true" />{threeAvailable ? "View in 360° VR" : "VR unavailable"}</button>
              )}
            </div>
          </aside>
        </div>
        <p className="jr-map-caption"><b>Schematic · order only</b> The line shows the order of your journey; it is not a geographic path or turn-by-turn navigation. Selecting a place inspects it; it does not indicate live position or progress.{stops.length > 3 ? <span className="jr-scroll-hint"> Scroll the route sideways to follow all {stops.length} stops.</span> : null}</p>
      </section>

      <section className="jr-secondary" aria-label="Ordered stops and heritage">
        <details className="jr-order" id="jr-order" open={orderOpen} onToggle={(event) => setOrderOpen(event.currentTarget.open)}>
          <summary>Ordered stops · full schedule &amp; access sources <ChevronDownIcon aria-hidden="true" /></summary>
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
            <p className="jr-eyebrow">02 <i aria-hidden="true" /> Heritage story</p>
            <h3>Context belongs beside the stop.</h3>
            <p className="jr-heritage-target">{pad(heritageStop.order)} · {nameOf(heritageStop)}</p>
            {interpretations[heritageStop.poiId]?.status === "known" ? (
              <>
                <button type="button" className="jr-link-button" aria-expanded={heritageOpen} onClick={() => setHeritageOpen((open) => !open)}>
                  <BookOpenIcon aria-hidden="true" />{heritageOpen ? "Close heritage story" : "Open heritage story"}<ArrowRightIcon aria-hidden="true" />
                </button>
                {heritageOpen ? <div className="jr-heritage-story"><StopInterpretationSection interpretation={interpretations[heritageStop.poiId]} /></div> : null}
              </>
            ) : (
              <p className="jr-heritage-unknown">{UNKNOWN_INTERPRETATION_MESSAGE}</p>
            )}
          </div>
        ) : null}
      </section>

      <section className="jr-3d-portal" id="jr-3d" aria-labelledby="jr-3d-heading">
        <div className="jr-portal-head">
          <div className="jr-portal-copy">
            <p className="jr-eyebrow">Same journey <i aria-hidden="true" /> Immersive VR</p>
            <h2 id="jr-3d-heading">Explore journey <em>in 360° VR.</em></h2>
            <p>Step directly inside each monument with guided audio narration, Day/Sunset/Night lighting, and a live route map.</p>
          </div>
          <div className="jr-portal-actions">
            <button type="button" className="jr-portal-button" aria-expanded={threeOpen} onClick={() => setThreeOpen((open) => !open)} disabled={!threeAvailable}>
              <span>{!threeAvailable ? "VR walkthrough unavailable" : threeOpen ? "Close 360° VR" : "Explore in 360° VR"}</span><ArrowRightIcon aria-hidden="true" />
            </button>
            <button type="button" className="jr-link-button" aria-expanded={mapOpen} onClick={() => setMapOpen((open) => !open)}>
              <MapPinIcon aria-hidden="true" />{mapOpen ? "Close map view" : "Inspect on map"}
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

function nodeLabel(item: RouteItem, entryLabel: string, nameOf: (stop: JourneyStop) => string) {
  if (item.kind === "entry") return `Inspect journey entry: ${entryLabel}, not a numbered stop`;
  if (item.kind === "access") return `Inspect access from entry to stop 1, ${nameOf(item.to)}: ${formatMinutes(item.to.travelFromPreviousMinutes)} walk`;
  if (item.kind === "travel") return `Inspect travel from stop ${item.from.order} to stop ${item.to.order}: ${formatMinutes(item.to.travelFromPreviousMinutes)} walk`;
  return `Inspect stop ${item.stop.order}, ${nameOf(item.stop)}, visit ${formatClock(item.stop.visitStartTime)} to ${formatClock(item.stop.departureTime)}`;
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

function Inspector({ item, entry, entryLabel, nameOf, names, first, confidence }: {
  item: RouteItem;
  entry: JourneyRouteEntry;
  entryLabel: string;
  nameOf: (stop: JourneyStop) => string;
  names: POINameLookup;
  first: JourneyStop | undefined;
  confidence: Record<POIId, DataConfidence>;
}) {
  if (item.kind === "entry") {
    return <>
      <div className="jr-selected"><small>Entry · start</small><h3>{entryLabel}</h3><p>Journey entry · not numbered as a visit stop</p></div>
      <dl className="jr-facts">
        <Fact label="Journey start" value={entry.startTime} />
        {entry.waitMinutes > 0 ? <Fact label="Wait at entry for opening" value={formatMinutes(entry.waitMinutes)} /> : null}
        {first ? <Fact label="Next visit" value={`${pad(first.order)} · ${nameOf(first)}`} /> : null}
        {first ? <Fact label="Access to first visit" value={formatMinutes(first.travelFromPreviousMinutes)} /> : null}
      </dl>
    </>;
  }
  if (item.kind === "access") {
    const path = entry.access?.transitPath.map((vertex) => vertex.label ?? "Unresolved location").join(" → ");
    return <>
      <div className="jr-selected"><small>Access / transit · unnumbered</small><h3>To {nameOf(item.to)}</h3><p>Passed-through places are transit — no visit time or admission is added</p></div>
      <dl className="jr-facts">
        <Fact label="Walking time" value={formatMinutes(item.to.travelFromPreviousMinutes)} />
        {entry.access ? <Fact label="Walking-time confidence" value={confidenceWord[entry.access.travelTimeConfidence]} /> : null}
        {path ? <Fact label="Path" value={path} /> : null}
        <Fact label="Arrive" value={formatClock(item.to.arrivalTime)} />
      </dl>
    </>;
  }
  if (item.kind === "travel") {
    const via = item.to.routeFromPrevious?.poiPath.slice(1, -1).map((id) => names[id]).filter(Boolean) ?? [];
    return <>
      <div className="jr-selected"><small>Travel · between stops</small><h3>{pad(item.from.order)} → {pad(item.to.order)}</h3><p>{nameOf(item.from)} to {nameOf(item.to)}</p></div>
      <dl className="jr-facts">
        <Fact label="Walking time" value={formatMinutes(item.to.travelFromPreviousMinutes)} />
        {via.length ? <Fact label="Via (transit)" value={via.join(", ")} /> : null}
        <Fact label="Depart" value={formatClock(item.from.departureTime)} />
        <Fact label="Arrive" value={formatClock(item.to.arrivalTime)} />
      </dl>
    </>;
  }
  const { stop } = item;
  return <>
    <div className="jr-selected"><small>Visit stop · {pad(stop.order)}</small><h3><span>{pad(stop.order)}</span>{nameOf(stop)}</h3><p>{stop.selectionReason}</p></div>
    <dl className="jr-facts">
      <Fact label="Visit" value={`${formatClock(stop.visitStartTime)}–${formatClock(stop.departureTime)}`} />
      <Fact label="Visit duration" value={`${formatMinutes(stop.visitMinutes)}${confidence[stop.poiId] ? ` · ${confidenceWord[confidence[stop.poiId]]}` : ""}`} />
      <Fact label={stop.order === 1 ? "Travel from entry" : "Travel from previous"} value={formatMinutes(stop.travelFromPreviousMinutes)} />
      {stop.waitBeforeVisitMinutes > 0 ? <Fact label="Wait for opening" value={formatMinutes(stop.waitBeforeVisitMinutes)} /> : null}
      {stop.matchedInterests.length ? <Fact label="Matches" value={stop.matchedInterests.map(interestLabel).join(" · ")} /> : null}
      <Fact label="Opening access" value={formatOperatingAccess(stop.availability)} />
    </dl>
  </>;
}
