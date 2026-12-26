import type { Locale } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

let activeAudio: HTMLAudioElement | null = null;

export function getLandmarkAudioUrl(locale: Locale, poiId: POIId): string {
  return `${BASE_PATH}/audio/petra/${locale}/${poiId}.mp3`;
}

export function isVoiceGuideSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "Audio" in window || ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
}

function pickVoice(locale: Locale): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const prefix = locale === "ar" ? "ar" : locale === "fr" ? "fr" : "en";
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(locale === "ar" ? "ar-jo" : locale === "fr" ? "fr-fr" : "en-gb")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
    null
  );
}

export function stopVoiceGuide() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio.src = "";
    } catch { /* ignore */ }
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }
}

export function speakStory(text: string, locale: Locale, onEnd: () => void, onError?: () => void) {
  stopVoiceGuide();
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    onError?.();
    onEnd();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale === "ar" ? "ar-JO" : locale === "fr" ? "fr-FR" : "en-US";
  utterance.rate = locale === "ar" ? 0.94 : 0.97;
  utterance.pitch = 1.0;

  const voice = pickVoice(locale);
  if (voice) utterance.voice = voice;

  utterance.onend = () => onEnd();
  utterance.onerror = () => {
    onError?.();
    onEnd();
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    onError?.();
    onEnd();
  }
}

/**
 * Plays a real pre-recorded studio MP3 narration (e.g., ElevenLabs Multilingual v2) for a landmark
 * in the active language (`ar` Fusha, `en`, `fr`). Falls back seamlessly to browser SpeechSynthesis
 * only when the MP3 asset is missing or fails to load.
 */
export function playLandmarkAudio(
  poiId: POIId,
  fallbackText: string,
  locale: Locale,
  onEnd: () => void,
  onMetadata?: (durationMs: number) => void,
) {
  stopVoiceGuide();
  if (typeof window === "undefined" || !("Audio" in window)) {
    speakStory(fallbackText, locale, onEnd);
    return;
  }

  const url = getLandmarkAudioUrl(locale, poiId);
  const audio = new Audio(url);
  audio.preload = "auto";
  audio.volume = 0.95;
  activeAudio = audio;

  let finished = false;
  let fellBack = false;

  const cleanup = () => {
    if (activeAudio === audio) activeAudio = null;
  };

  const finishOnce = () => {
    if (finished || fellBack) return;
    finished = true;
    cleanup();
    onEnd();
  };

  const fallbackOnce = () => {
    if (finished || fellBack || activeAudio !== audio) return;
    fellBack = true;
    cleanup();
    speakStory(fallbackText, locale, onEnd);
  };

  audio.addEventListener("loadedmetadata", () => {
    if (activeAudio === audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      onMetadata?.(Math.round(audio.duration * 1000));
    }
  });
  audio.addEventListener("ended", finishOnce);
  audio.addEventListener("error", fallbackOnce);

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch((err) => {
      // Only fall back on missing/unsupported media; leave autoplay block gracefully idle
      if (err && err.name === "NotAllowedError") {
        finishOnce();
      } else {
        fallbackOnce();
      }
    });
  }
}
