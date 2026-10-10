"use client";

import { useCallback, useEffect, useReducer } from "react";
import { initialPlayback, transitionPlayback, type PlaybackEvent } from "@/lib/journey/three/cinematic-playback";

export function useCinematicPlayback(count: number, manualSelectionVersion: number) {
  const [state, dispatch] = useReducer(
    (current: typeof initialPlayback, event: PlaybackEvent) => transitionPlayback(current, event, count),
    initialPlayback,
  );
  // Timeline/map interactions explicitly release camera ownership.
  useEffect(() => { dispatch("exit"); }, [manualSelectionVersion]);
  const send = useCallback((event: PlaybackEvent) => dispatch(event), []);
  return { state, send };
}
