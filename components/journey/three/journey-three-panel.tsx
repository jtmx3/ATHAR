"use client";

import dynamic from "next/dynamic";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CompassIcon,
  ExternalLinkIcon,
  EyeIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SparklesIcon,
  SquareIcon,
  SunIcon,
  SunriseIcon,
  Volume2Icon,
  XIcon,
} from "lucide-react";
import { Component, type KeyboardEvent, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Journey3DViewModel } from "@/lib/journey/spatial/journey-3d-view-model";
import { getGoogleMapsPlaceUrl, getVRPanorama, VR_PANORAMA_DISCLOSURE } from "@/lib/journey/three/petra-vr-panoramas";
import { buildCinematicSequence } from "@/lib/journey/three/cinematic-playback";
import type { TimeOfDay } from "@/lib/journey/three/vr-audio-engine";
import { isVoiceGuideSupported, playLandmarkAudio, speakStory, stopVoiceGuide } from "@/lib/journey/three/voice-guide";
import { LanguageSwitcher, useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedVisitsCount,
  getLocalizedPoiFacts,
  getLocalizedPoiName,
  getLocalizedPoiStory,
  localizeEntryLabel,
  t,
} from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";
import { Button } from "@/components/ui/button";

const PetraVRViewer = dynamic(() => import("./vr/petra-vr-viewer").then((m) => m.PetraVRViewer), {
  ssr: false,
  loading: () => null,
});

class VRErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() {
    return this.state.failed
      ? <div className="a3d-unavailable"><CompassIcon aria-hidden="true" /><p>The 360° VR walkthrough is unavailable. Your timeline and map are still available.</p></div>
      : this.props.children;
  }
}

type PanelProps = {
  model: Journey3DViewModel | null;
  selectedPoiId: POIId | null;
  onSelectStop: (poiId: POIId) => void;
  onCinematicSelectStop: (poiId: POIId) => void;
  manualSelectionVersion: number;
  onResetView: () => void;
};

type EntryControl = { open?: boolean; onOpenChange?: (open: boolean) => void; hideIntro?: boolean };

const pad = (order: number) => String(order).padStart(2, "0");
const FOCUSABLE = "button:not([disabled]), summary, [href], [tabindex]:not([tabindex='-1'])";
const TOUR_FALLBACK_MS = 26000;
const TOUR_HOLD_MS = 2200;

function JourneyVRExperience({ model, selectedPoiId, onSelectStop, onClose }:
  PanelProps & { model: Journey3DViewModel; onClose: () => void }) {
  const { locale } = useLocale();
  const sequence = useMemo(() => buildCinematicSequence(model), [model]);
  const vrStops = useMemo(() => sequence.filter((item) => Boolean(getVRPanorama(item.stop.poiId))).map((item) => item.stop), [sequence]);
  const firstVRStop = vrStops[0] ?? null;

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [vrAutoLook, setVrAutoLook] = useState(false);
  const [guidedTour, setGuidedTour] = useState(false);
  const [tourDoneBanner, setTourDoneBanner] = useState(false);

  const dialog = useRef<HTMLDivElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const tourTimerRef = useRef<number | null>(null);
  const tourHoldRef = useRef<number | null>(null);

  const entryLabel = localizeEntryLabel(locale, model.entry?.point?.label ?? null);

  // Active stop: respect exact user selection (even non-VR stops so fallback card displays honestly)
  const selectedStop = selectedPoiId ? model.stops.find((s) => s.poiId === selectedPoiId) ?? null : null;
  const currentStop = selectedStop ?? firstVRStop ?? model.stops[0] ?? null;
  const currentIndex = currentStop ? sequence.findIndex((item) => item.stop.poiId === currentStop.poiId) : -1;
  const currentHasVR = Boolean(currentStop && getVRPanorama(currentStop.poiId));

  const prevVRStop = useMemo(() => {
    if (currentIndex <= 0) return undefined;
    for (let i = currentIndex - 1; i >= 0; i--) {
      if (getVRPanorama(sequence[i].stop.poiId)) return sequence[i].stop;
    }
    return undefined;
  }, [currentIndex, sequence]);

  const nextVRStop = useMemo(() => {
    if (currentIndex < 0) return undefined;
    for (let i = currentIndex + 1; i < sequence.length; i++) {
      if (getVRPanorama(sequence[i].stop.poiId)) return sequence[i].stop;
    }
    return undefined;
  }, [currentIndex, sequence]);

  const clearTourTimers = useCallback(() => {
    if (tourTimerRef.current !== null) { window.clearTimeout(tourTimerRef.current); tourTimerRef.current = null; }
    if (tourHoldRef.current !== null) { window.clearTimeout(tourHoldRef.current); tourHoldRef.current = null; }
  }, []);

  const stopGuidedTour = useCallback(() => {
    clearTourTimers();
    stopVoiceGuide();
    setGuidedTour(false);
    setVrAutoLook(false);
    setVoicePlaying(false);
  }, [clearTourTimers]);

  // Cancel speech cleanly when switching away or closing dialog
  useEffect(() => {
    return () => {
      clearTourTimers();
      stopVoiceGuide();
    };
  }, [clearTourTimers]);

  // Guided Cinematic Auto-Tour: narrates current stop in active language, then morphs to next VR stop
  const currentPoiId = currentStop?.poiId;
  const currentOrderLabel = currentStop?.label ?? "";
  useEffect(() => {
    if (!guidedTour || !currentPoiId) return;
    if (!getVRPanorama(currentPoiId)) {
      if (nextVRStop) onSelectStop(nextVRStop.poiId);
      else {
        const id = window.requestAnimationFrame(() => stopGuidedTour());
        return () => window.cancelAnimationFrame(id);
      }
      return;
    }

    let cancelled = false;
    let advanced = false;
    const scheduleAdvance = () => {
      if (cancelled || advanced) return;
      advanced = true;
      clearTourTimers();
      setVoicePlaying(false);
      tourHoldRef.current = window.setTimeout(() => {
        if (cancelled) return;
        if (nextVRStop) {
          onSelectStop(nextVRStop.poiId);
        } else {
          setGuidedTour(false);
          setVrAutoLook(false);
          setTourDoneBanner(true);
        }
      }, TOUR_HOLD_MS);
    };

    const story = getLocalizedPoiStory(locale, currentPoiId, currentOrderLabel);
    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setVrAutoLook(true);
      setTourDoneBanner(false);
      if (isVoiceGuideSupported()) {
        setVoicePlaying(true);
        playLandmarkAudio(
          currentPoiId,
          story,
          locale,
          scheduleAdvance,
          (durationMs) => {
            if (cancelled) return;
            if (tourTimerRef.current !== null) window.clearTimeout(tourTimerRef.current);
            tourTimerRef.current = window.setTimeout(scheduleAdvance, Math.max(durationMs + 1500, 4000));
          },
        );
      }
      // Headless / silent-voice safety fallback so auto-tour always advances reliably
      tourTimerRef.current = window.setTimeout(scheduleAdvance, TOUR_FALLBACK_MS);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      clearTourTimers();
      stopVoiceGuide();
    };
  }, [clearTourTimers, currentOrderLabel, currentPoiId, guidedTour, locale, nextVRStop, onSelectStop, stopGuidedTour]);

  const toggleGuidedTour = () => {
    if (guidedTour) {
      stopGuidedTour();
      return;
    }
    setTourDoneBanner(false);
    if (!currentHasVR && firstVRStop) {
      onSelectStop(firstVRStop.poiId);
    }
    setGuidedTour(true);
  };

  const handleManualSelectStop = useCallback((poiId: POIId) => {
    if (guidedTour) stopGuidedTour();
    stopVoiceGuide();
    setVoicePlaying(false);
    setTourDoneBanner(false);
    onSelectStop(poiId);
  }, [guidedTour, onSelectStop, stopGuidedTour]);

  const handleSpeakText = useCallback((text: string) => {
    if (!isVoiceGuideSupported()) return;
    if (guidedTour) stopGuidedTour();
    setVoicePlaying(true);
    speakStory(text, locale, () => setVoicePlaying(false));
  }, [guidedTour, locale, stopGuidedTour]);

  const toggleVoiceForStop = useCallback((poiId: POIId, fallbackLabel: string) => {
    if (guidedTour) stopGuidedTour();
    if (voicePlaying) {
      stopVoiceGuide();
      setVoicePlaying(false);
      return;
    }
    if (!isVoiceGuideSupported()) return;
    setVoicePlaying(true);
    playLandmarkAudio(poiId, getLocalizedPoiStory(locale, poiId, fallbackLabel), locale, () => setVoicePlaying(false));
  }, [guidedTour, locale, stopGuidedTour, voicePlaying]);

  const step = (direction: 1 | -1) => {
    const target = direction === 1 ? nextVRStop : prevVRStop;
    if (target) handleManualSelectStop(target.poiId);
  };

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    backButton.current?.focus({ preventScroll: true });
    return () => { root.style.overflow = previousOverflow; opener?.focus?.({ preventScroll: true }); };
  }, []);

  useEffect(() => {
    const track = rail.current;
    const currentStep = track?.querySelector<HTMLElement>("[aria-current='step']");
    if (!track || !currentStep) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    currentStep.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest", inline: "center" });
  }, [currentStop?.poiId, locale]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (currentHasVR) return; // PetraVRViewer handles Escape cleanly (hotspot first, then close)
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !dialog.current) return;
    const items = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((item) => item.offsetParent !== null);
    if (!items.length) return;
    const [first, last] = [items[0], items[items.length - 1]];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const currentName = currentStop ? getLocalizedPoiName(locale, currentStop.poiId, currentStop.label) : "";
  const currentFacts = currentStop ? getLocalizedPoiFacts(locale, currentStop.poiId) : [];
  const currentStreetView = currentStop ? getGoogleMapsPlaceUrl(currentStop.poiId) : null;
  const vrStopPosition = currentStop ? vrStops.findIndex((s) => s.poiId === currentStop.poiId) + 1 : 0;
  const voiceSupported = isVoiceGuideSupported();

  return (
    <div ref={dialog} className="a3d" role="dialog" aria-modal="true" aria-labelledby="a3d-title" onKeyDown={onKeyDown}>
      <header className="a3d-header">
        <button ref={backButton} type="button" className="a3d-back" onClick={onClose} aria-label={t(locale, "close3DLabel")}>
          <ChevronLeftIcon className="icon-directional" aria-hidden="true" /><span>{t(locale, "backToResult")}</span>
        </button>
        <div className="a3d-heading">
          <p className="a3d-kicker">{t(locale, "kickerVR")}</p>
          <h2 id="a3d-title">{t(locale, "titleVRA")} <em>{t(locale, "titleVRB")}</em></h2>
        </div>
        <div className="a3d-header-end">
          <LanguageSwitcher variant="hud" />
          <p className="a3d-count"><b>{sequence.length}</b> {formatLocalizedVisitsCount(locale, sequence.length).replace(`${sequence.length} `, "")}<span> · {t(locale, "fromPrefix")} {entryLabel}</span></p>
        </div>
      </header>

      <div className="a3d-stage">
        <VRErrorBoundary onError={() => {}}>
          {currentStop && currentHasVR ? (
            <PetraVRViewer
              stop={currentStop}
              stops={model.stops}
              connections={model.connections}
              prevStop={prevVRStop}
              nextStop={nextVRStop}
              onNavigateStop={(poiId) => onSelectStop(poiId)}
              autoLook={vrAutoLook}
              onAutoLookChange={(val) => {
                setVrAutoLook(val);
                if (!val && guidedTour) stopGuidedTour();
              }}
              onClose={onClose}
              timeOfDay={timeOfDay}
              soundEnabled={soundEnabled}
              onSoundToggle={() => setSoundEnabled((v) => !v)}
              onSpeakText={handleSpeakText}
              dialogRef={dialog}
            />
          ) : currentStop ? (
            <div className="vr-fallback-stage">
              <div className="vr-fallback-card" role="region" aria-label={currentName}>
                <p className="a3d-focus-over"><span>{t(locale, "stopLabel")} {pad(currentStop.order)}</span><span>{t(locale, "minimapNoVr")}</span></p>
                <h3>{currentName}</h3>
                {currentFacts.length ? (
                  <ul className="a3d-fact-chips" aria-label="Architectural facts">
                    {currentFacts.map((fact) => <li key={fact}>{fact}</li>)}
                  </ul>
                ) : null}
                <p className="vr-fallback-note">{t(locale, "vrFallbackNote")}</p>
                <div className="vr-fallback-actions">
                  {voiceSupported ? (
                    <button type="button" className={`a3d-audio-btn${voicePlaying ? " is-playing" : ""}`} onClick={() => toggleVoiceForStop(currentStop.poiId, currentStop.label)}>
                      {voicePlaying ? <SquareIcon aria-hidden="true" /> : <Volume2Icon aria-hidden="true" />}
                      <span>{t(locale, voicePlaying ? "stopStory" : "listenStory")}</span>
                    </button>
                  ) : null}
                  {currentStreetView ? (
                    <a href={currentStreetView} target="_blank" rel="noopener noreferrer" className="a3d-vr-cta is-external">
                      <ExternalLinkIcon aria-hidden="true" />
                      <span>{t(locale, "openStreetView")}</span>
                    </a>
                  ) : null}
                  {nextVRStop ? (
                    <button type="button" className="a3d-vr-cta" onClick={() => handleManualSelectStop(nextVRStop.poiId)}>
                      <EyeIcon aria-hidden="true" />
                      <span>{t(locale, "continueVrTour")} {pad(nextVRStop.order)} {getLocalizedPoiName(locale, nextVRStop.poiId, nextVRStop.label)}</span>
                    </button>
                  ) : firstVRStop ? (
                    <button type="button" className="a3d-vr-cta" onClick={() => handleManualSelectStop(firstVRStop.poiId)}>
                      <EyeIcon aria-hidden="true" />
                      <span>{t(locale, "continueVrTour")} {pad(firstVRStop.order)} {getLocalizedPoiName(locale, firstVRStop.poiId, firstVRStop.label)}</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </VRErrorBoundary>

        {currentStop ? (
          <p className="a3d-caption" aria-hidden="true">
            {`${t(locale, "captionPetra")} · ${t(locale, "stopLabel")} ${pad(currentStop.order)} · ${t(locale, "captionVR")}`}
          </p>
        ) : null}

        {/* Clean top-center Day / Sunset / Petra by Night bar */}
        <div className="a3d-time-switch" role="group" aria-label={t(locale, "lightingGroup")}>
          <button type="button" className={`a3d-time-btn${timeOfDay === "day" ? " is-active" : ""}`} aria-pressed={timeOfDay === "day"} onClick={() => setTimeOfDay("day")}>
            <SunIcon aria-hidden="true" /><span>{t(locale, "timeDay")}</span>
          </button>
          <button type="button" className={`a3d-time-btn${timeOfDay === "sunset" ? " is-active" : ""}`} aria-pressed={timeOfDay === "sunset"} onClick={() => setTimeOfDay("sunset")}>
            <SunriseIcon aria-hidden="true" /><span>{t(locale, "timeSunset")}</span>
          </button>
          <button type="button" className={`a3d-time-btn is-night${timeOfDay === "night" ? " is-active" : ""}`} aria-pressed={timeOfDay === "night"} onClick={() => setTimeOfDay("night")}>
            <MoonIcon aria-hidden="true" /><span>{t(locale, "timeNight")}</span>
          </button>
        </div>

        {/* Guided Auto-Tour live status pill */}
        {guidedTour && currentStop ? (
          <p className="a3d-tour-banner" role="status">
            <SparklesIcon aria-hidden="true" />
            <span>{`${t(locale, "guidedTourActive")} · ${pad(currentStop.order)} ${currentName}${vrStopPosition > 0 ? ` (${vrStopPosition}/${vrStops.length})` : ""}`}</span>
          </p>
        ) : tourDoneBanner ? (
          <p className="a3d-tour-banner is-done" role="status">
            <SparklesIcon aria-hidden="true" />
            <span>{t(locale, "guidedTourComplete")}</span>
          </p>
        ) : null}

        {/* Bottom-start focus card with Architectural Facts Badges + Voice Guide */}
        {currentStop && currentHasVR ? (
          <div className="a3d-focus a3d-focus-vr" aria-live="polite">
            <p className="a3d-focus-over"><span>{t(locale, "insideVR")}</span><span>{currentIndex + 1} {t(locale, "ofLabel")} {sequence.length}</span></p>
            <h3><small>{t(locale, "stopLabel")} {pad(currentStop.order)}</small>{currentName}</h3>
            {currentFacts.length ? (
              <ul className="a3d-fact-chips" aria-label="Architectural facts">
                {currentFacts.map((fact) => <li key={fact}>{fact}</li>)}
              </ul>
            ) : null}
            <p className="a3d-focus-asset">{t(locale, "vrPhotosphereNote")}</p>
            {voiceSupported ? (
              <button
                type="button"
                className={`a3d-audio-btn${voicePlaying ? " is-playing" : ""}`}
                onClick={() => toggleVoiceForStop(currentStop.poiId, currentStop.label)}
              >
                {voicePlaying ? <SquareIcon aria-hidden="true" /> : <Volume2Icon aria-hidden="true" />}
                <span>{t(locale, voicePlaying ? "stopStory" : "listenStory")}</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <nav className="a3d-rail" aria-label="Ordered journey progression">
        <div className="a3d-rail-track" ref={rail}>
          <span className="a3d-access" aria-hidden="true"><i />{entryLabel}</span>
          {sequence.map(({ stop }, index) => (
            <button key={stop.poiId} type="button" onClick={() => handleManualSelectStop(stop.poiId)}
              className={`a3d-step${currentIndex > index ? " is-passed" : ""}${!getVRPanorama(stop.poiId) ? " is-no-vr" : ""}`}
              aria-current={currentStop?.poiId === stop.poiId ? "step" : undefined}>
              <i aria-hidden="true">{pad(stop.order)}</i><span>{getLocalizedPoiName(locale, stop.poiId, stop.label)}</span>
            </button>
          ))}
          <span className="a3d-end" aria-hidden="true">{t(locale, "endLabel")}</span>
        </div>
      </nav>

      <footer className="a3d-bar">
        <div className="a3d-notes">
          <p>{t(locale, "conceptDisclosure")}</p>
          <details>
            <summary>{t(locale, "journeyNotes")}</summary>
            <p>{VR_PANORAMA_DISCLOSURE}</p>
          </details>
        </div>
        <div className="a3d-controls" aria-label="VR tour controls" role="group">
          <Button type="button" className="a3d-play" disabled={!vrStops.length} onClick={toggleGuidedTour}>
            {guidedTour ? <SquareIcon aria-hidden="true" /> : <SparklesIcon aria-hidden="true" />}
            <span>{t(locale, guidedTour ? "guidedTourStop" : "guidedTourStart")}</span>
          </Button>
          <Button type="button" variant="outline" disabled={!currentHasVR} onClick={() => { if (guidedTour) stopGuidedTour(); setVrAutoLook((v) => !v); }}>
            {vrAutoLook ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
            <span>{t(locale, vrAutoLook ? "auto360Pause" : "auto360Start")}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => step(-1)} disabled={!prevVRStop}>
            <ChevronLeftIcon className="icon-directional" aria-hidden="true" /><span>{t(locale, "previous")}</span>
          </Button>
          <Button type="button" variant="outline" onClick={() => step(1)} disabled={!nextVRStop}>
            <span>{t(locale, "next")}</span><ChevronRightIcon className="icon-directional" aria-hidden="true" />
          </Button>
        </div>
      </footer>
    </div>
  );
}

export function JourneyThreePanel({ open: controlledOpen, onOpenChange, hideIntro = false, ...props }: PanelProps & EntryControl) {
  const { locale } = useLocale();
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
        <h3 id="journey-3d-heading" className="font-heading text-2xl font-semibold">360° VR Walkthrough</h3>
        <p className="mt-1 text-sm text-muted-foreground">Step inside your personalized Petra journey in interactive 360° VR with narrated audio and live route tracking.</p>
      </div>
      {hideIntro ? null : <Button type="button" variant={open ? "outline" : "default"} onClick={() => setOpen((value) => !value)} disabled={!available}>
        {open ? <XIcon aria-hidden="true" /> : <CompassIcon aria-hidden="true" />}
        {open ? t(locale, "closeVR") : available ? t(locale, "exploreInVR") : "VR unavailable"}
      </Button>}
    </div>
    {!available ? <>
      <Button type="button" disabled><PlayIcon aria-hidden="true" />{t(locale, "exploreInVR")}</Button>
      <p className="text-sm text-muted-foreground">360° VR walkthrough is unavailable: this journey has no stops with usable locations.</p>
    </> : open && model ? (
      <JourneyVRExperience key={JSON.stringify(model)} {...props} model={model} onClose={() => setOpen(() => false)} />
    ) : null}
  </section>;
}
