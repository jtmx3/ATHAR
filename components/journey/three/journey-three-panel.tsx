"use client";

import dynamic from "next/dynamic";
import { BoxIcon, ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, RotateCcwIcon, ScanIcon, XIcon } from "lucide-react";
import { Component, type KeyboardEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  JOURNEY_3D_CONNECTION_DISCLOSURE,
  JOURNEY_3D_POSITION_DISCLOSURE,
  type Journey3DViewModel,
} from "@/lib/journey/spatial/journey-3d-view-model";
import { getJourneyLandmarkAssets, getLandmarkAsset, LANDMARK_ALIGNMENT_DISCLOSURE } from "@/lib/journey/three/petra-landmark-assets";
import { buildCinematicSequence, CINEMATIC_DISCLOSURE } from "@/lib/journey/three/cinematic-playback";
import { useCinematicPlayback } from "./cinematic/use-cinematic-playback";
import type { LandmarkLoadStatus } from "./landmarks/petra-landmark";
import type { POIId } from "@/lib/journey/types";
import { Button } from "@/components/ui/button";

const JourneyThreeScene = dynamic(() => import("./journey-three-scene"), {
  ssr: false,
  // The B FINAL preparing overlay covers the stage until the first live frame.
  loading: () => null,
});

class ThreeErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() {
    return this.state.failed
      ? <div className="a3d-unavailable"><BoxIcon aria-hidden="true" /><p>The 3D view is unavailable. Your timeline and map are still available.</p></div>
      : this.props.children;
  }
}

type PanelProps = {
  model: Journey3DViewModel | null;
  selectedPoiId: POIId | null;
  onSelectStop: (poiId: POIId) => void;
  /** Updates shared selection without scrolling away from cinematic playback. */
  onCinematicSelectStop: (poiId: POIId) => void;
  manualSelectionVersion: number;
  onResetView: () => void;
};

/** Optional presentation control so a page-level entry point can open the same 3D view. */
type EntryControl = { open?: boolean; onOpenChange?: (open: boolean) => void; hideIntro?: boolean };

const pad = (order: number) => String(order).padStart(2, "0");
const FOCUSABLE = "button:not([disabled]), summary, [href], [tabindex]:not([tabindex='-1'])";
export const JOURNEY_3D_CONCEPT_DISCLOSURE = "Conceptual 3D journey · order and relationships — not turn-by-turn navigation";

function representation(poiId: POIId, status: LandmarkLoadStatus | undefined) {
  if (!getLandmarkAsset(poiId)) return "Journey marker · no detailed 3D model for this stop";
  if (status === "failed") return "Landmark model unavailable · shown as a journey marker";
  if (status === "ready") return "Real Petra landmark model";
  return "Loading real landmark model…";
}

function JourneyThreeExperience({ model, selectedPoiId, onSelectStop, onCinematicSelectStop, onResetView, manualSelectionVersion, onClose }:
  PanelProps & { model: Journey3DViewModel; onClose: () => void }) {
  const sequence = useMemo(() => buildCinematicSequence(model), [model]);
  const { state, send } = useCinematicPlayback(sequence.length, manualSelectionVersion);
  const [ready, setReady] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const [landmarkStatus, setLandmarkStatus] = useState<Partial<Record<POIId, LandmarkLoadStatus>>>({});
  const dialog = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  const cinematic = state.status !== "idle";
  const current = sequence[state.index]?.stop;
  const focused = cinematic ? (state.phase === "overview" ? undefined : current) : model.stops.find((stop) => stop.poiId === selectedPoiId);
  const focusIndex = focused ? sequence.findIndex((item) => item.stop.poiId === focused.poiId) : -1;
  const entryLabel = model.entry?.point?.label ?? "Journey start";
  const landmarks = useMemo(() => getJourneyLandmarkAssets(model), [model]);
  const readyCount = landmarks.filter(({ asset }) => landmarkStatus[asset.poiId] === "ready").length;
  const failedCount = landmarks.filter(({ asset }) => landmarkStatus[asset.poiId] === "failed").length;

  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => { setReady(true); send("exit"); }, [send]);
  const onLandmarkStatus = useCallback((poiId: POIId, status: LandmarkLoadStatus) =>
    setLandmarkStatus((previous) => previous[poiId] === status || previous[poiId] === "ready" && status === "loading" ? previous : { ...previous, [poiId]: status }), []);
  const advance = useCallback(() => {
    if (state.status === "playing" && state.phase === "travel" && current) onCinematicSelectStop(current.poiId);
    send("advance");
  }, [current, onCinematicSelectStop, send, state.phase, state.status]);
  const selectStop = useCallback((poiId: POIId) => { send("exit"); onSelectStop(poiId); }, [onSelectStop, send]);
  const overview = useCallback(() => { send("exit"); onResetView(); setResetVersion((version) => version + 1); }, [onResetView, send]);
  const step = (direction: 1 | -1) => {
    if (state.status === "playing") return send(direction === 1 ? "skip-next" : "skip-previous");
    const target = sequence[focusIndex + direction];
    if (target) selectStop(target.stop.poiId);
    else if (direction === -1) overview();
  };

  // Modal presentation: lock page scroll, focus the way back, restore focus on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    backButton.current?.focus({ preventScroll: true });
    return () => { root.style.overflow = previousOverflow; opener?.focus?.({ preventScroll: true }); };
  }, []);

  // Keep the current progression step visible without scrolling the page.
  useEffect(() => {
    const track = rail.current;
    const currentStep = track?.querySelector<HTMLElement>("[aria-current='step']");
    if (!track || !currentStep) return;
    const left = currentStep.offsetLeft - (track.clientWidth - currentStep.offsetWidth) / 2;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
  }, [focused?.poiId]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.stopPropagation(); onClose(); return; }
    if (event.key !== "Tab" || !dialog.current) return;
    const items = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => item.offsetParent !== null);
    if (!items.length) return;
    const [first, last] = [items[0], items[items.length - 1]];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const kicker = state.status === "playing" ? "Journey in motion" : state.status === "paused" ? "Paused · drag to explore"
    : state.status === "completed" ? "Journey complete" : focused ? "Stop in focus" : "The same journey, now in 3D";
  const moment = state.status === "completed" ? "Journey complete" : state.status === "paused" ? "Paused"
    : state.status === "playing" ? state.phase === "travel" ? "Approaching" : "Now visiting" : "Selected visit";
  const previous = focusIndex > 0 ? sequence[focusIndex - 1].stop : null;
  const next = sequence[focusIndex + 1]?.stop ?? null;
  const playLabel = state.status === "playing" ? "Pause" : state.status === "paused" ? "Resume" : state.status === "completed" ? "Replay journey" : "Play journey";

  return (
    <div ref={dialog} className="a3d" role="dialog" aria-modal="true" aria-labelledby="a3d-title" onKeyDown={onKeyDown}>
      <header className="a3d-header">
        <button ref={backButton} type="button" className="a3d-back" onClick={onClose} aria-label="Close 3D view and return to your journey result">
          <ChevronLeftIcon aria-hidden="true" /><span>Journey result</span>
        </button>
        <div className="a3d-heading">
          <p className="a3d-kicker">{kicker}</p>
          <h2 id="a3d-title">Your journey, <em>in 3D.</em></h2>
        </div>
        <p className="a3d-count"><b>{sequence.length}</b> {sequence.length === 1 ? "selected visit" : "selected visits"}<span> · from {entryLabel}</span></p>
      </header>

      <div className="a3d-stage">
        <ThreeErrorBoundary onError={onError}>
          <JourneyThreeScene model={model} selectedPoiId={selectedPoiId} focusedPoiId={focused?.poiId ?? null} onSelectStop={selectStop}
            playback={state} sequence={sequence} resetVersion={resetVersion} onAdvance={advance} onReady={onReady}
            landmarkStatus={landmarkStatus} onLandmarkStatus={onLandmarkStatus} />
        </ThreeErrorBoundary>
        <div className="a3d-shade" aria-hidden="true" />
        <p className="a3d-caption" aria-hidden="true">Petra · {focused ? `Stop ${pad(focused.order)}` : "Full journey"} · conceptual, not to scale</p>

        {landmarks.length > 0 && ready && (readyCount + failedCount < landmarks.length || failedCount > 0) ? (
          <p className="a3d-assets" role="status">
            {readyCount + failedCount < landmarks.length ? <i className="a3d-indeterminate" aria-hidden="true" /> : null}
            {readyCount + failedCount < landmarks.length
              ? `Landmark models · ${readyCount} of ${landmarks.length} ready`
              : `${readyCount} of ${landmarks.length} landmark models shown · ${failedCount} as journey markers`}
          </p>
        ) : null}

        {focused ? (
          <div className="a3d-focus" aria-live="polite">
            <p className="a3d-focus-over"><span>{moment}</span><span>{focusIndex + 1} of {sequence.length}</span></p>
            <h3><small>Stop {pad(focused.order)}</small>{focused.label}</h3>
            <p className="a3d-focus-asset">{representation(focused.poiId, landmarkStatus[focused.poiId])}</p>
            <p className="a3d-focus-context">
              {previous ? `Before · ${pad(previous.order)} ${previous.label}` : `Before · ${entryLabel} (entry)`}
              {next ? `  /  Next · ${pad(next.order)} ${next.label}` : "  /  End of journey"}
            </p>
          </div>
        ) : (
          <div className="a3d-focus a3d-entry" aria-live="polite">
            <p className="a3d-focus-over"><span>Entry · unnumbered</span></p>
            <h3>{entryLabel}</h3>
            <p className="a3d-focus-asset">Access / transit · unnumbered <span aria-hidden="true">→</span> {sequence[0] ? `Stop ${pad(sequence[0].stop.order)} ${sequence[0].stop.label}` : "your selected visits"}</p>
          </div>
        )}

        {!ready ? (
          <div className="a3d-preparing" role="status">
            <p className="a3d-kicker">Preparing your 3D journey</p>
            <p>The same journey — {entryLabel}, access, then {sequence.length} {sequence.length === 1 ? "selected visit" : "selected visits"} in order.</p>
            <div className="a3d-trace" aria-hidden="true"><i /><i /><i /><i /><i /></div>
          </div>
        ) : null}
      </div>

      <nav className="a3d-rail" aria-label="Ordered journey progression">
        <div className="a3d-rail-track" ref={rail}>
          <button type="button" className="a3d-step a3d-step-entry" onClick={overview} aria-current={!focused ? "step" : undefined}
            aria-label={`Entry, ${entryLabel}, unnumbered. Show the full journey`}>
            <i aria-hidden="true" /><span><small>Entry</small>{entryLabel}</span>
          </button>
          <span className="a3d-access" aria-hidden="true"><i />Access / transit</span>
          {sequence.map(({ stop }, index) => (
            <button key={stop.poiId} type="button" onClick={() => selectStop(stop.poiId)}
              className={`a3d-step${focusIndex > index ? " is-passed" : ""}`}
              aria-current={focused?.poiId === stop.poiId ? "step" : undefined}
              aria-label={`Stop ${stop.order}: ${stop.label}${getLandmarkAsset(stop.poiId) ? "" : ", journey marker"}`}>
              <i aria-hidden="true">{pad(stop.order)}</i><span>{stop.label}</span>
            </button>
          ))}
          <span className="a3d-end" aria-hidden="true">End</span>
        </div>
      </nav>

      <footer className="a3d-bar">
        <div className="a3d-notes">
          <p>{JOURNEY_3D_CONCEPT_DISCLOSURE}</p>
          <details>
            <summary>Journey notes</summary>
            {model.disclosure.approximatePositions ? <p>{JOURNEY_3D_POSITION_DISCLOSURE}</p> : null}
            {model.disclosure.hasVisualConnections ? <p>{JOURNEY_3D_CONNECTION_DISCLOSURE}</p> : null}
            <p>{CINEMATIC_DISCLOSURE}</p>
            {model.disclosure.unplacedStopOrders.length ? <p>Not shown in 3D (no location yet): stop {model.disclosure.unplacedStopOrders.join(", ")}.</p> : null}
            {landmarks.length ? <p>{LANDMARK_ALIGNMENT_DISCLOSURE}</p> : null}
            <p>The entry and access are not numbered stops. Stops without a detailed model are shown as abstract sandstone markers, not reconstructions.</p>
            <p>Drag to orbit and scroll or pinch to zoom when playback is paused or stopped.</p>
          </details>
        </div>
        <div className="a3d-controls" aria-label="Journey playback controls" role="group">
          <Button type="button" className="a3d-play" disabled={!ready || !sequence.length}
            onClick={() => send(state.status === "playing" ? "pause" : state.status === "paused" ? "resume" : "play")}>
            {state.status === "playing" ? <PauseIcon aria-hidden="true" /> : state.status === "completed" ? <RotateCcwIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
            {playLabel}
          </Button>
          <Button type="button" variant="outline" onClick={() => step(-1)} disabled={!ready || (state.status === "playing" ? state.phase === "overview" : !focused)}
            aria-label={focusIndex <= 0 ? "Previous: back to entry overview" : "Previous stop"}>
            <ChevronLeftIcon aria-hidden="true" /><span>Previous</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => step(1)} disabled={!ready || focusIndex >= sequence.length - 1}
            aria-label="Next stop">
            <span>Next</span><ChevronRightIcon aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" onClick={overview} disabled={!ready} aria-label="Overview of the full journey">
            <ScanIcon aria-hidden="true" /><span>Overview</span>
          </Button>
        </div>
        <p className="sr-only" role="status">
          {state.status === "playing" ? state.phase === "overview" ? "Journey overview" : `${moment} stop ${current?.order}: ${current?.label}` : state.status === "completed" ? "Journey complete" : ""}
        </p>
      </footer>
    </div>
  );
}

export function JourneyThreePanel({ open: controlledOpen, onOpenChange, hideIntro = false, ...props }: PanelProps & EntryControl) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (update: (value: boolean) => boolean) => {
    const next = update(open);
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  const { model } = props;
  const available = Boolean(model && buildCinematicSequence(model).length);
  return <section aria-labelledby="journey-3d-heading" className={hideIntro ? "flex flex-col gap-4" : "flex flex-col gap-4 border-t border-border pt-10"}>
    <div className={hideIntro ? "sr-only" : "flex flex-wrap items-start justify-between gap-4"}>
      <div className="max-w-2xl">
        <h3 id="journey-3d-heading" className="font-heading text-2xl font-semibold">Journey in 3D</h3>
        <p className="mt-1 text-sm text-muted-foreground">Explore your personalized journey in 3D, with real landmark visualization where available.</p>
      </div>
      {hideIntro ? null : <Button type="button" variant={open ? "outline" : "default"} onClick={() => setOpen((value) => !value)} disabled={!available}>
        {open ? <XIcon aria-hidden="true" /> : <BoxIcon aria-hidden="true" />}
        {open ? "Close 3D view" : available ? "View journey in 3D" : "3D view unavailable"}
      </Button>}
    </div>
    {!available ? <>
      <Button type="button" disabled><PlayIcon aria-hidden="true" />Play Journey</Button>
      <p className="text-sm text-muted-foreground">3D playback is unavailable: this journey has no stops with usable map locations.</p>
    </> : open && model ? (
      // A changed journey or closed view starts a fresh playback session and cancels its timers.
      <JourneyThreeExperience key={JSON.stringify(model)} {...props} model={model} onClose={() => setOpen(() => false)} />
    ) : null}
  </section>;
}
