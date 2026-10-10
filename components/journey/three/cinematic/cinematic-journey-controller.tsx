"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useSyncExternalStore, type ComponentRef } from "react";
import { Vector3 } from "three";
import { HOLD_SECONDS, movementSeconds, type CameraShot, type PlaybackState } from "@/lib/journey/three/cinematic-playback";

const query = "(prefers-reduced-motion: reduce)";
function subscribeMotion(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const motionSnapshot = () => window.matchMedia(query).matches;
const serverMotionSnapshot = () => false;

type Movement = { from: Vector3; fromTarget: Vector3; to: Vector3; toTarget: Vector3; elapsed: number; duration: number; cinematic: boolean };

/** Sole owner of automatic camera movement; OrbitControls owns paused/manual views. */
export function CinematicJourneyController({ state, shot, manualShot, resetVersion, radius, onAdvance, onReady }: {
  state: PlaybackState;
  shot: CameraShot;
  manualShot: CameraShot;
  resetVersion: number;
  radius: number;
  onAdvance: () => void;
  onReady: () => void;
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const motion = useRef<Movement | null>(null);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const reducedMotion = useSyncExternalStore(subscribeMotion, motionSnapshot, serverMotionSnapshot);

  const reportedReady = useRef(false);
  useEffect(() => {
    motion.current = null;
    if (!controls.current || state.status === "paused" || state.status === "completed") return;
    if (state.status === "playing" && state.phase === "hold") {
      // No animation loop during a stop's dwell. Pausing/unmounting cancels this timer.
      const timer = window.setTimeout(onAdvance, HOLD_SECONDS * 1000);
      return () => window.clearTimeout(timer);
    }
    const destination = state.status === "playing" ? shot : manualShot;
    // Clear residual orbit damping before capturing the transition's start pose.
    const damping = controls.current.enableDamping;
    controls.current.enableDamping = false;
    controls.current.update();
    controls.current.enableDamping = damping;
    motion.current = {
      from: camera.position.clone(), fromTarget: controls.current.target.clone(),
      to: new Vector3(...destination.position), toTarget: new Vector3(...destination.target),
      elapsed: 0, duration: state.status === "playing" ? movementSeconds(state.phase, reducedMotion) : reducedMotion ? 0 : 0.8,
      cinematic: state.status === "playing",
    };
    invalidate();
    return () => { motion.current = null; };
  }, [camera, invalidate, manualShot, onAdvance, reducedMotion, resetVersion, shot, state.index, state.phase, state.run, state.status]);

  useFrame((_, delta) => {
    // Readiness follows the first live frame with controls, not an effect before drawing.
    if (controls.current && !reportedReady.current) {
      reportedReady.current = true;
      onReady();
    }
    const move = motion.current;
    if (!move || !controls.current) return;
    // Seconds, not frame counts. Cap long background-tab gaps to avoid skipping a flight.
    move.elapsed += Math.min(delta, 0.1);
    const t = move.duration === 0 ? 1 : Math.min(1, move.elapsed / move.duration);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(move.from, move.to, eased);
    controls.current.target.lerpVectors(move.fromTarget, move.toTarget, eased);
    camera.lookAt(controls.current.target);
    controls.current.update();
    if (t === 1) {
      motion.current = null;
      if (move.cinematic) onAdvance();
    } else invalidate();
  });

  return <OrbitControls
    ref={controls}
    makeDefault
    enabled={state.status !== "playing"}
    enableDamping={state.status !== "playing"}
    dampingFactor={0.08}
    minDistance={3}
    maxDistance={Math.max(30, radius * 5)}
    maxPolarAngle={Math.PI / 2.05}
    enablePan
    onStart={() => { motion.current = null; }}
  />;
}
