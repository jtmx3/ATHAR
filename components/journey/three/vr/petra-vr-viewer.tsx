"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CompassIcon,
  ExternalLinkIcon,
  InfoIcon,
  Maximize2Icon,
  Minimize2Icon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RotateCcwIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ACESFilmicToneMapping,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  LinearFilter,
  type Mesh,
  type Points,
  type PointsMaterial,
  type ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
} from "three";
import type { Journey3DConnection, Journey3DStop } from "@/lib/journey/spatial/journey-3d-view-model";
import { getGoogleMapsPlaceUrl, getVRPanorama, type VRHotspot } from "@/lib/journey/three/petra-vr-panoramas";
import { type TimeOfDay, VRAudioEngine } from "@/lib/journey/three/vr-audio-engine";
import { useLocale } from "@/lib/i18n/locale-context";
import { getLocalizedHotspot, getLocalizedPoiName, t } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";
import { VRMinimap } from "./vr-minimap";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
function resolveAssetUrl(path: string) {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}

const SPHERE_RADIUS = 120;
const MAX_WALK_RADIUS = 30;
const WALK_SPEED = 18;
const YAW_KEY_SPEED = 68;
const BASE_FOV = 78;
const MORPH_DURATION = 0.95;
const DUST_COUNT = 160;

const pad = (order: number) => String(order).padStart(2, "0");
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let d = ((toDeg - fromDeg + 540) % 360) - 180;
  if (d < -180) d += 360;
  return d;
}

function yawPitchToVec(yawDeg: number, pitchDeg: number, radius = 42): [number, number, number] {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  return [
    Math.sin(yaw) * Math.cos(pitch) * radius,
    Math.sin(pitch) * radius,
    -Math.cos(yaw) * Math.cos(pitch) * radius,
  ];
}

function compassLabel(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return `${dirs[Math.round(norm / 45) % 8]} · ${Math.round(norm)}°`;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function createSoftParticleTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 240, 212, 1)");
    grad.addColorStop(0.35, "rgba(255, 224, 178, 0.7)");
    grad.addColorStop(1, "rgba(255, 210, 150, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function buildDeterministicDustGeometry(): { geometry: BufferGeometry; seeds: Float32Array } {
  const positions = new Float32Array(DUST_COUNT * 3);
  const seeds = new Float32Array(DUST_COUNT * 3);
  let state = 0x51a7b3c9;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
  for (let i = 0; i < DUST_COUNT; i++) {
    positions[i * 3] = (rand() * 2 - 1) * 48;
    positions[i * 3 + 1] = -12 + rand() * 36;
    positions[i * 3 + 2] = (rand() * 2 - 1) * 48;
    seeds[i * 3] = rand() * Math.PI * 2;
    seeds[i * 3 + 1] = 0.25 + rand() * 0.55;
    seeds[i * 3 + 2] = 0.25 + rand() * 0.65;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  return { geometry, seeds };
}

/* ---------------- Atmospheric Day / Sunset / Petra by Night Photosphere Shader */

const PHOTOSPHERE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  void main() {
    vUv = uv;
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PHOTOSPHERE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uOpacity;
  uniform float uExposure;
  uniform vec3 uTint;
  uniform float uNightMix;
  uniform float uCandleGlow;
  uniform vec2 uWalkOffset;
  uniform vec3 uSunDir;
  uniform vec3 uRayColor;
  uniform float uRayIntensity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vLocalPos;

  float hashStar(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    // Pseudo-3D foreground depth parallax proportional to walking displacement (seamless horizontal wrap)
    float depthMask = clamp((1.0 - smoothstep(0.46, 0.82, vUv.y)) * 0.85 + 0.15, 0.0, 1.0);
    vec2 pUv = vec2(
      fract(vUv.x + uWalkOffset.x * depthMask),
      clamp(vUv.y + uWalkOffset.y * depthMask, 0.002, 0.998)
    );

    vec3 baseCol = uHasMap > 0.5 ? texture2D(uMap, pUv).rgb : vec3(0.08, 0.06, 0.05);
    vec3 col = baseCol * uTint * uExposure;

    // Gentle horizon focus lift for cinematic monument depth
    float horizonFocus = 1.0 + 0.055 * exp(-pow((vUv.y - 0.5) * 3.8, 2.0));
    col *= horizonFocus;

    // Deep starry twilight sky gradient in upper hemisphere during Sunset / Petra by Night
    float skyMask = smoothstep(0.50, 0.86, pUv.y);
    float luma = dot(baseCol, vec3(0.299, 0.587, 0.114));
    float skyLikely = skyMask * smoothstep(0.08, 0.52, luma);
    vec3 nightSky = vec3(0.008, 0.015, 0.048);
    col = mix(col, nightSky, skyLikely * uNightMix * 0.86);

    // Subtle twinkling desert stars above horizon at night
    if (uNightMix > 0.05 && skyLikely > 0.15) {
      vec2 grid = floor(pUv * vec2(260.0, 130.0));
      float s = hashStar(grid);
      if (s > 0.992) {
        float twinkle = 0.55 + 0.45 * sin(uTime * 2.4 + s * 90.0);
        col += vec3(0.85, 0.92, 1.0) * twinkle * skyLikely * uNightMix * 1.15;
      }
    }

    // Dynamic volumetric sun god-rays / moonlight atmospheric glow
    vec3 viewDir = normalize(vLocalPos);
    float sunAlign = max(dot(viewDir, normalize(uSunDir)), 0.0);
    float upperShaft = smoothstep(0.32, 0.90, pUv.y);
    float shaftWave = 0.55 + 0.45 * sin(pUv.x * 38.0 + pUv.y * 14.0 - uTime * 0.25);
    float godRays = (pow(sunAlign, 4.0) * 0.55 + pow(sunAlign, 14.0) * 0.45) * upperShaft * shaftWave;
    col += uRayColor * godRays * uRayIntensity;

    // Warm flickering Petra-by-Night candlelight rising from the canyon floor
    if (uCandleGlow > 0.01) {
      float floorMask = 1.0 - smoothstep(0.16, 0.54, pUv.y);
      float flicker = 0.86 + 0.14 * sin(uTime * 5.0 + pUv.x * 20.0) * cos(uTime * 3.1 - pUv.x * 11.0);
      vec3 candleBounce = vec3(0.42, 0.15, 0.032) * floorMask * flicker * uCandleGlow;
      col += candleBounce;

      if (pUv.y > 0.22 && pUv.y < 0.43) {
        vec2 cGrid = floor(pUv * vec2(96.0, 48.0));
        vec2 cFrac = fract(pUv * vec2(96.0, 48.0)) - 0.5;
        float h = hashStar(cGrid + vec2(3.7, 9.1));
        if (h > 0.965) {
          float dist = length(cFrac);
          float dotGlow = smoothstep(0.32, 0.02, dist) * (0.75 + 0.25 * sin(uTime * 7.2 + h * 40.0));
          col += vec3(1.15, 0.55, 0.12) * dotGlow * uCandleGlow;
        }
      }
    }

    gl_FragColor = vec4(max(col, 0.0), uOpacity);
    #include <colorspace_fragment>
  }
`;

const TIME_GRADE: Record<TimeOfDay, {
  exposure: number;
  tint: [number, number, number];
  nightMix: number;
  candleGlow: number;
  dustColor: string;
  dustOpacity: number;
  sunDir: [number, number, number];
  rayColor: [number, number, number];
  rayIntensity: number;
}> = {
  day: {
    exposure: 1.0,
    tint: [1.0, 1.0, 1.0],
    nightMix: 0.0,
    candleGlow: 0.0,
    dustColor: "#ffe9c6",
    dustOpacity: 0.34,
    sunDir: [-0.38, 0.58, -0.72],
    rayColor: [1.0, 0.9, 0.72],
    rayIntensity: 0.26,
  },
  sunset: {
    exposure: 0.95,
    tint: [1.14, 0.78, 0.56],
    nightMix: 0.16,
    candleGlow: 0.1,
    dustColor: "#ffbd78",
    dustOpacity: 0.42,
    sunDir: [0.46, 0.34, -0.82],
    rayColor: [1.0, 0.62, 0.34],
    rayIntensity: 0.36,
  },
  night: {
    exposure: 0.42,
    tint: [0.34, 0.44, 0.78],
    nightMix: 0.92,
    candleGlow: 1.0,
    dustColor: "#ff9b36",
    dustOpacity: 0.68,
    sunDir: [0.28, 0.74, -0.61],
    rayColor: [0.52, 0.68, 1.0],
    rayIntensity: 0.2,
  },
};

type MoveDir = "forward" | "back" | "left" | "right";

type RigState = {
  targetYaw: number;
  targetPitch: number;
  targetFov: number;
  yaw: number;
  pitch: number;
  fov: number;
  posX: number;
  posZ: number;
  targetX: number;
  targetZ: number;
  walkPhase: number;
  lastStepIndex: number;
  bobY: number;
  bobLat: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
  walkGoalActive: boolean;
};

type TransitionState = {
  active: boolean;
  progress: number;
  duration: number;
  direction: "next" | "prev";
  outgoingTex: Texture | null;
  incomingTex: Texture | null;
  targetUrl: string | null;
  startYaw: number;
  targetYaw: number;
  startPitch: number;
  targetPitch: number;
  startPosX: number;
  startPosZ: number;
};

function DustMotes({ reduced, timeOfDay }: { reduced: boolean; timeOfDay: TimeOfDay }) {
  const pointsRef = useRef<Points>(null);
  const matRef = useRef<PointsMaterial>(null);
  const { geometry, seeds } = useMemo(() => buildDeterministicDustGeometry(), []);
  const spriteTex = useMemo(() => createSoftParticleTexture(), []);
  const basePositions = useMemo(() => new Float32Array((geometry.getAttribute("position") as BufferAttribute).array), [geometry]);
  const targetColor = useMemo(() => new Color(), []);

  useEffect(() => () => {
    geometry.dispose();
    spriteTex.dispose();
  }, [geometry, spriteTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const grade = TIME_GRADE[timeOfDay];
    if (matRef.current) {
      targetColor.set(grade.dustColor);
      matRef.current.color.lerp(targetColor, 1 - Math.exp(-3.5 * dt));
      matRef.current.opacity += (grade.dustOpacity - matRef.current.opacity) * (1 - Math.exp(-3.5 * dt));
      matRef.current.size = timeOfDay === "night" ? 0.72 : 0.56;
    }

    if (reduced || !pointsRef.current) return;
    const t = state.clock.elapsedTime;
    const attr = geometry.getAttribute("position") as BufferAttribute;
    const arr = attr.array as Float32Array;
    const rise = timeOfDay === "night" ? 1.8 : 0.0;
    for (let i = 0; i < DUST_COUNT; i++) {
      const phase = seeds[i * 3];
      const speed = seeds[i * 3 + 1];
      const amp = seeds[i * 3 + 2];
      arr[i * 3] = basePositions[i * 3] + Math.sin(t * speed * 0.45 + phase) * amp * 1.4;
      const baseY = basePositions[i * 3 + 1];
      const driftY = Math.cos(t * speed * 0.32 + phase * 1.3) * amp * 0.9;
      arr[i * 3 + 1] = rise > 0 ? -12 + (((baseY + 12) + t * speed * rise) % 36) : baseY + driftY;
      arr[i * 3 + 2] = basePositions[i * 3 + 2] + Math.sin(t * speed * 0.38 + phase * 0.7) * amp * 1.4;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry} renderOrder={4}>
      <pointsMaterial
        ref={matRef}
        map={spriteTex}
        color="#ffe9c6"
        size={0.56}
        sizeAttenuation
        transparent
        opacity={0.34}
        depthWrite={false}
      />
    </points>
  );
}

function PhotosphereScene({
  currentTexRef,
  transitionRef,
  rigRef,
  keysRef,
  padMoveRef,
  audioRef,
  timeOfDay,
  autoLook,
  hotspots,
  hotspotElsRef,
  chevronElsRef,
  bloomRef,
  hasNextStop,
  hasPrevStop,
  activeHotspotId,
  onHeading,
  onMorphFinish,
  reducedMotion,
}: {
  currentTexRef: React.MutableRefObject<Texture | null>;
  transitionRef: React.MutableRefObject<TransitionState>;
  rigRef: React.MutableRefObject<RigState>;
  keysRef: React.MutableRefObject<Set<string>>;
  padMoveRef: React.MutableRefObject<Record<MoveDir, boolean>>;
  audioRef: React.MutableRefObject<VRAudioEngine | null>;
  timeOfDay: TimeOfDay;
  autoLook: boolean;
  hotspots: VRHotspot[];
  hotspotElsRef: React.MutableRefObject<Map<string, HTMLDivElement>>;
  chevronElsRef: React.MutableRefObject<{ next: HTMLButtonElement | null; prev: HTMLButtonElement | null }>;
  bloomRef: React.MutableRefObject<HTMLDivElement | null>;
  hasNextStop: boolean;
  hasPrevStop: boolean;
  activeHotspotId: string | null;
  onHeading: (yawDeg: number) => void;
  onMorphFinish: (url: string, tex: Texture) => void;
  reducedMotion: boolean;
}) {
  const outMeshRef = useRef<Mesh>(null);
  const outMatRef = useRef<ShaderMaterial>(null);
  const inMeshRef = useRef<Mesh>(null);
  const inMatRef = useRef<ShaderMaterial>(null);
  const headingTimer = useRef(0);
  const lastReportedYaw = useRef(Number.NaN);
  const scratch = useMemo(() => ({
    pt: new Vector3(),
    toPt: new Vector3(),
    camDir: new Vector3(),
    tintTarget: new Color(),
    rayTarget: new Color(),
    sunTarget: new Vector3(),
  }), []);

  const outUniforms = useMemo(() => ({
    uMap: { value: null as Texture | null },
    uHasMap: { value: 0 },
    uOpacity: { value: 1 },
    uExposure: { value: 1 },
    uTint: { value: new Color(1, 1, 1) },
    uNightMix: { value: 0 },
    uCandleGlow: { value: 0 },
    uWalkOffset: { value: [0, 0] },
    uSunDir: { value: new Vector3(-0.38, 0.58, -0.72) },
    uRayColor: { value: new Color(1.0, 0.9, 0.72) },
    uRayIntensity: { value: 0.26 },
    uTime: { value: 0 },
  }), []);

  const inUniforms = useMemo(() => ({
    uMap: { value: null as Texture | null },
    uHasMap: { value: 0 },
    uOpacity: { value: 0 },
    uExposure: { value: 1 },
    uTint: { value: new Color(1, 1, 1) },
    uNightMix: { value: 0 },
    uCandleGlow: { value: 0 },
    uWalkOffset: { value: [0, 0] },
    uSunDir: { value: new Vector3(-0.38, 0.58, -0.72) },
    uRayColor: { value: new Color(1.0, 0.9, 0.72) },
    uRayIntensity: { value: 0.26 },
    uTime: { value: 0 },
  }), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const rig = rigRef.current;
    const tr = transitionRef.current;
    const cam = state.camera;
    const keys = keysRef.current;
    const padMove = padMoveRef.current;

    const outMesh = outMeshRef.current;
    const outMat = outMatRef.current;
    const inMesh = inMeshRef.current;
    const inMat = inMatRef.current;

    const outU = outMat?.uniforms;
    const inU = inMat?.uniforms;

    // Smoothly animate Day / Sunset / Petra by Night shader grading, God-rays & depth parallax
    const grade = TIME_GRADE[timeOfDay];
    const gAlpha = reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);
    scratch.tintTarget.setRGB(grade.tint[0], grade.tint[1], grade.tint[2]);
    scratch.rayTarget.setRGB(grade.rayColor[0], grade.rayColor[1], grade.rayColor[2]);
    scratch.sunTarget.set(grade.sunDir[0], grade.sunDir[1], grade.sunDir[2]);
    const walkOffX = (rig.posX / MAX_WALK_RADIUS) * 0.016;
    const walkOffY = (rig.posZ / MAX_WALK_RADIUS) * 0.0055;

    for (const u of [outU, inU]) {
      if (!u) continue;
      u.uTime.value = state.clock.elapsedTime;
      u.uExposure.value += (grade.exposure - u.uExposure.value) * gAlpha;
      (u.uTint.value as Color).lerp(scratch.tintTarget, gAlpha);
      u.uNightMix.value += (grade.nightMix - u.uNightMix.value) * gAlpha;
      u.uCandleGlow.value += (grade.candleGlow - u.uCandleGlow.value) * gAlpha;
      (u.uSunDir.value as Vector3).lerp(scratch.sunTarget, gAlpha);
      (u.uRayColor.value as Color).lerp(scratch.rayTarget, gAlpha);
      u.uRayIntensity.value += (grade.rayIntensity - u.uRayIntensity.value) * gAlpha;
      const wo = u.uWalkOffset.value as number[];
      wo[0] = walkOffX;
      wo[1] = walkOffY;
    }

    let overlayFade = 1;

    if (tr.active && tr.incomingTex) {
      overlayFade = 0;
      tr.progress = Math.min(1, tr.progress + dt / tr.duration);
      const tProg = tr.progress;
      const dirSign = tr.direction === "next" ? 1 : -1;

      const p1 = smoothstep(tProg / 0.42);
      const outShiftZ = dirSign * 36 * p1;
      const p2Raw = clamp((tProg - 0.26) / 0.58, 0, 1);
      const p2 = smoothstep(p2Raw);
      const inShiftZ = -dirSign * 26 * (1 - easeOutCubic(p2Raw));

      let morphFov = BASE_FOV;
      if (tProg < 0.36) {
        morphFov = BASE_FOV - 20 * smoothstep(tProg / 0.36);
      } else {
        morphFov = 58 + (BASE_FOV + 10 - 58) * smoothstep((tProg - 0.36) / 0.22);
        if (tProg > 0.58) {
          morphFov = BASE_FOV + 10 - 10 * easeOutCubic((tProg - 0.58) / 0.42);
        }
      }

      const bloom = tProg < 0.42
        ? smoothstep(tProg / 0.42) * 0.54
        : (1 - smoothstep((tProg - 0.42) / 0.52)) * 0.54;
      if (bloomRef.current) {
        bloomRef.current.style.opacity = bloom.toFixed(3);
      }

      const settle = smoothstep(tProg);
      rig.posX = tr.startPosX * (1 - settle);
      rig.posZ = tr.startPosZ * (1 - settle);
      rig.targetX = rig.posX;
      rig.targetZ = rig.posZ;
      rig.bobY = 0;
      rig.bobLat = 0;

      const yawTurn = tr.startYaw + shortestAngleDelta(tr.startYaw, tr.targetYaw) * smoothstep(clamp(tProg / 0.65, 0, 1));
      rig.yaw = yawTurn;
      rig.targetYaw = yawTurn;
      rig.pitch = tr.startPitch + (tr.targetPitch - tr.startPitch) * settle;
      rig.targetPitch = rig.pitch;
      rig.fov = morphFov;
      rig.targetFov = BASE_FOV;

      if (outMesh && outU) {
        const showOut = Boolean(tr.outgoingTex);
        outMesh.visible = showOut;
        outMesh.position.set(0, 0, outShiftZ);
        if (outU.uMap.value !== tr.outgoingTex && tr.outgoingTex) {
          outU.uMap.value = tr.outgoingTex;
          outU.uHasMap.value = 1;
        }
        outU.uOpacity.value = 1;
      }

      if (inMesh && inU) {
        inMesh.visible = true;
        inMesh.position.set(0, 0, inShiftZ);
        if (inU.uMap.value !== tr.incomingTex) {
          inU.uMap.value = tr.incomingTex;
          inU.uHasMap.value = 1;
        }
        inU.uOpacity.value = p2;
      }

      if (tProg >= 1) {
        const finishedUrl = tr.targetUrl;
        const finishedTex = tr.incomingTex;
        currentTexRef.current = finishedTex;
        tr.active = false;
        tr.outgoingTex = null;
        tr.incomingTex = null;
        tr.targetUrl = null;
        rig.yaw = tr.targetYaw;
        rig.targetYaw = tr.targetYaw;
        rig.pitch = tr.targetPitch;
        rig.targetPitch = tr.targetPitch;
        rig.fov = BASE_FOV;
        rig.targetFov = BASE_FOV;
        rig.posX = 0;
        rig.posZ = 0;
        rig.targetX = 0;
        rig.targetZ = 0;
        if (bloomRef.current) bloomRef.current.style.opacity = "0";
        if (outMesh && outU) {
          outMesh.visible = true;
          outMesh.position.set(0, 0, 0);
          outU.uMap.value = finishedTex;
          outU.uHasMap.value = 1;
          outU.uOpacity.value = 1;
        }
        if (inMesh) inMesh.visible = false;
        if (finishedUrl && finishedTex) onMorphFinish(finishedUrl, finishedTex);
      }
    } else {
      if (bloomRef.current && bloomRef.current.style.opacity !== "0") {
        bloomRef.current.style.opacity = "0";
      }
      if (inMesh && inMesh.visible) inMesh.visible = false;
      if (outMesh && outU) {
        const activeTex = currentTexRef.current;
        outMesh.visible = Boolean(activeTex);
        outMesh.position.set(0, 0, 0);
        if (outU.uMap.value !== activeTex) {
          outU.uMap.value = activeTex;
          outU.uHasMap.value = activeTex ? 1 : 0;
        }
        outU.uOpacity.value = 1;
      }

      const yawLeft = keys.has("q") || keys.has("arrowleft");
      const yawRight = keys.has("e") || keys.has("arrowright");
      if (yawLeft) rig.targetYaw -= YAW_KEY_SPEED * dt;
      if (yawRight) rig.targetYaw += YAW_KEY_SPEED * dt;
      if (autoLook && !rig.dragging && !activeHotspotId && !yawLeft && !yawRight) {
        rig.targetYaw += dt * 7.5;
      }

      let moveFwd = 0;
      let moveRight = 0;
      if (keys.has("w") || keys.has("arrowup") || padMove.forward) moveFwd += 1;
      if (keys.has("s") || keys.has("arrowdown") || padMove.back) moveFwd -= 1;
      if (keys.has("d") || padMove.right) moveRight += 1;
      if (keys.has("a") || padMove.left) moveRight -= 1;

      if (moveFwd !== 0 || moveRight !== 0) {
        rig.walkGoalActive = false;
        const len = Math.hypot(moveFwd, moveRight);
        moveFwd /= len;
        moveRight /= len;
        const yawRad = (rig.yaw * Math.PI) / 180;
        const fwdX = Math.sin(yawRad);
        const fwdZ = -Math.cos(yawRad);
        const rightX = Math.cos(yawRad);
        const rightZ = Math.sin(yawRad);
        rig.targetX += (fwdX * moveFwd + rightX * moveRight) * WALK_SPEED * dt;
        rig.targetZ += (fwdZ * moveFwd + rightZ * moveRight) * WALK_SPEED * dt;
        const r = Math.hypot(rig.targetX, rig.targetZ);
        if (r > MAX_WALK_RADIUS) {
          rig.targetX = (rig.targetX / r) * MAX_WALK_RADIUS;
          rig.targetZ = (rig.targetZ / r) * MAX_WALK_RADIUS;
        }
      }

      const lookAlpha = 1 - Math.exp(-9.5 * dt);
      const posAlpha = 1 - Math.exp((rig.walkGoalActive ? -5.0 : -7.5) * dt);
      rig.yaw += (rig.targetYaw - rig.yaw) * lookAlpha;
      rig.pitch += (rig.targetPitch - rig.pitch) * lookAlpha;
      rig.fov += (rig.targetFov - rig.fov) * lookAlpha;

      const prevX = rig.posX;
      const prevZ = rig.posZ;
      rig.posX += (rig.targetX - rig.posX) * posAlpha;
      rig.posZ += (rig.targetZ - rig.posZ) * posAlpha;

      if (rig.walkGoalActive && Math.hypot(rig.targetX - rig.posX, rig.targetZ - rig.posZ) < 0.18) {
        rig.walkGoalActive = false;
      }

      const speed = dt > 0 ? Math.hypot(rig.posX - prevX, rig.posZ - prevZ) / dt : 0;
      if (speed > 0.9) {
        rig.walkPhase += dt * 7.5;
        const stepIdx = Math.floor(rig.walkPhase / Math.PI);
        if (stepIdx !== rig.lastStepIndex) {
          rig.lastStepIndex = stepIdx;
          audioRef.current?.triggerFootstep();
        }
        if (!reducedMotion) {
          const intensity = clamp(speed / 12, 0, 1);
          const bobTargetY = Math.sin(rig.walkPhase) * 0.42 * intensity;
          const bobTargetLat = Math.cos(rig.walkPhase * 0.5) * 0.14 * intensity;
          rig.bobY += (bobTargetY - rig.bobY) * (1 - Math.exp(-12 * dt));
          rig.bobLat += (bobTargetLat - rig.bobLat) * (1 - Math.exp(-12 * dt));
        }
      } else {
        const settleBob = 1 - Math.exp(-8 * dt);
        rig.bobY *= 1 - settleBob;
        rig.bobLat *= 1 - settleBob;
      }
    }

    const yawRad = (rig.yaw * Math.PI) / 180;
    const rightX = Math.cos(yawRad);
    const rightZ = Math.sin(yawRad);
    cam.position.set(rig.posX + rightX * rig.bobLat, rig.bobY, rig.posZ + rightZ * rig.bobLat);
    cam.rotation.order = "YXZ";
    cam.rotation.y = -yawRad;
    cam.rotation.x = (rig.pitch * Math.PI) / 180;
    cam.rotation.z = 0;

    if ("fov" in cam && Math.abs((cam as { fov: number }).fov - rig.fov) > 0.02) {
      (cam as { fov: number; updateProjectionMatrix: () => void }).fov = rig.fov;
      (cam as { updateProjectionMatrix: () => void }).updateProjectionMatrix();
    }
    cam.updateMatrixWorld();

    const { width, height } = state.size;
    const { pt, toPt, camDir } = scratch;
    cam.getWorldDirection(camDir);

    const projectToEl = (
      el: HTMLElement | null | undefined,
      worldPos: [number, number, number],
      extraAlpha = 1,
      pinToBottomEdge = false,
    ) => {
      if (!el) return;
      pt.set(worldPos[0], worldPos[1], worldPos[2]);
      toPt.subVectors(pt, cam.position);
      const depth = toPt.dot(camDir);
      if (depth <= 0.25 || overlayFade * extraAlpha <= 0.02) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }
      pt.project(cam);
      let sx = (pt.x * 0.5 + 0.5) * width;
      let sy = (-pt.y * 0.5 + 0.5) * height;
      if (pinToBottomEdge && pt.z <= 1) {
        sx = clamp(sx, 140, Math.max(140, width - 140));
        sy = clamp(sy, 118, Math.max(118, height - 54));
      } else if (sx < -140 || sx > width + 140 || sy < -90 || sy > height + 90 || pt.z > 1) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = (overlayFade * extraAlpha).toFixed(3);
      el.style.pointerEvents = overlayFade > 0.5 ? "auto" : "none";
    };

    for (const hs of hotspots) {
      const el = hotspotElsRef.current.get(hs.id);
      const isSelected = hs.id === activeHotspotId;
      projectToEl(el, yawPitchToVec(hs.yawDeg, hs.pitchDeg, 46), isSelected ? 1 : 0.96);
    }

    const walkDist = Math.hypot(rig.posX, rig.posZ);
    const facingDotForward = Math.cos(yawRad);

    const nextEl = chevronElsRef.current.next;
    if (hasNextStop && nextEl) {
      const edgePrompt = !tr.active && walkDist > MAX_WALK_RADIUS * 0.78 && facingDotForward > 0.35;
      projectToEl(nextEl, yawPitchToVec(0, -18, 56), 1, facingDotForward > 0.45);
      nextEl.classList.toggle("is-edge-prompt", edgePrompt);
    }
    const prevEl = chevronElsRef.current.prev;
    if (hasPrevStop && prevEl) {
      const edgePrompt = !tr.active && walkDist > MAX_WALK_RADIUS * 0.78 && facingDotForward < -0.35;
      projectToEl(prevEl, yawPitchToVec(180, -19, 56), 1, facingDotForward < -0.45);
      prevEl.classList.toggle("is-edge-prompt", edgePrompt);
    }

    headingTimer.current += dt;
    if (headingTimer.current > 0.1) {
      headingTimer.current = 0;
      if (!Number.isFinite(lastReportedYaw.current) || Math.abs(rig.yaw - lastReportedYaw.current) > 0.4) {
        lastReportedYaw.current = rig.yaw;
        onHeading(rig.yaw);
      }
    }
  });

  return (
    <>
      <mesh ref={outMeshRef} scale={[-1, 1, 1]} rotation={[0, -Math.PI / 2, 0]} renderOrder={1}>
        <sphereGeometry args={[SPHERE_RADIUS, 64, 32]} />
        <shaderMaterial
          ref={outMatRef}
          vertexShader={PHOTOSPHERE_VERT}
          fragmentShader={PHOTOSPHERE_FRAG}
          uniforms={outUniforms}
          side={BackSide}
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={inMeshRef} visible={false} scale={[-1, 1, 1]} rotation={[0, -Math.PI / 2, 0]} renderOrder={2}>
        <sphereGeometry args={[SPHERE_RADIUS - 2, 64, 32]} />
        <shaderMaterial
          ref={inMatRef}
          vertexShader={PHOTOSPHERE_VERT}
          fragmentShader={PHOTOSPHERE_FRAG}
          uniforms={inUniforms}
          side={BackSide}
          transparent
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </mesh>
      <DustMotes reduced={reducedMotion} timeOfDay={timeOfDay} />
    </>
  );
}

export function PetraVRViewer({
  stop,
  stops,
  connections,
  prevStop,
  nextStop,
  onNavigateStop,
  autoLook,
  onAutoLookChange,
  onClose,
  timeOfDay,
  soundEnabled,
  onSoundToggle,
  onSpeakText,
  dialogRef,
}: {
  stop: Journey3DStop;
  stops: Journey3DStop[];
  connections: Journey3DConnection[];
  prevStop?: Journey3DStop;
  nextStop?: Journey3DStop;
  onNavigateStop: (poiId: POIId) => void;
  autoLook: boolean;
  onAutoLookChange: (value: boolean) => void;
  onClose: () => void;
  timeOfDay: TimeOfDay;
  soundEnabled: boolean;
  onSoundToggle: () => void;
  onSpeakText: (text: string) => void;
  dialogRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { locale } = useLocale();
  const panorama = useMemo(() => getVRPanorama(stop.poiId), [stop.poiId]);
  const streetViewUrl = useMemo(() => getGoogleMapsPlaceUrl(stop.poiId), [stop.poiId]);
  const targetUrl = panorama ? resolveAssetUrl(panorama.panoramaPath) : null;
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [heading, setHeading] = useState(0);
  const [showHint, setShowHint] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [groundCursor, setGroundCursor] = useState<{ x: number; y: number; visible: boolean }>({ x: 0, y: 0, visible: false });

  const loadFailed = !targetUrl || failedUrl === targetUrl;
  const loading = Boolean(targetUrl && !loadFailed && loadedUrl === null);

  const stageRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const textureCache = useRef<Map<string, Texture>>(new Map());
  const currentTexRef = useRef<Texture | null>(null);
  const loadedUrlRef = useRef<string | null>(null);
  const hotspotElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const chevronElsRef = useRef<{ next: HTMLButtonElement | null; prev: HTMLButtonElement | null }>({ next: null, prev: null });
  const keysRef = useRef<Set<string>>(new Set());
  const padMoveRef = useRef<Record<MoveDir, boolean>>({ forward: false, back: false, left: false, right: false });
  const pendingNavRef = useRef<{ poiId: POIId; direction: "next" | "prev" } | null>(null);
  const lastSeqOrderRef = useRef<number>(stop.order);
  const audioRef = useRef<VRAudioEngine | null>(null);

  const rigRef = useRef<RigState>({
    targetYaw: panorama?.initialYawDeg ?? 0,
    targetPitch: panorama?.initialPitchDeg ?? 4,
    targetFov: BASE_FOV,
    yaw: panorama?.initialYawDeg ?? 0,
    pitch: panorama?.initialPitchDeg ?? 4,
    fov: BASE_FOV,
    posX: 0,
    posZ: 0,
    targetX: 0,
    targetZ: 0,
    walkPhase: 0,
    lastStepIndex: 0,
    bobY: 0,
    bobLat: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    walkGoalActive: false,
  });

  const transitionRef = useRef<TransitionState>({
    active: false,
    progress: 0,
    duration: MORPH_DURATION,
    direction: "next",
    outgoingTex: null,
    incomingTex: null,
    targetUrl: null,
    startYaw: 0,
    targetYaw: 0,
    startPitch: 4,
    targetPitch: 4,
    startPosX: 0,
    startPosZ: 0,
  });

  // Procedural ambient audio engine lifecycle
  useEffect(() => {
    const engine = new VRAudioEngine();
    audioRef.current = engine;
    return () => {
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    audioRef.current?.setScene(stop.poiId, timeOfDay);
  }, [stop.poiId, timeOfDay]);

  // Fullscreen status sync
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = () => {
    const el = dialogRef.current ?? stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else if ("requestFullscreen" in el) {
      void el.requestFullscreen().catch(() => {});
    }
  };

  const loadTextureAsync = useCallback((url: string): Promise<Texture> => {
    const cached = textureCache.current.get(url);
    if (cached) return Promise.resolve(cached);
    return new Promise((resolve, reject) => {
      const loader = new TextureLoader();
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = SRGBColorSpace;
          tex.minFilter = LinearFilter;
          tex.magFilter = LinearFilter;
          tex.anisotropy = 8;
          textureCache.current.set(url, tex);
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
  }, []);

  const beginMorphTo = useCallback((url: string, tex: Texture, direction: "next" | "prev", targetYawDeg: number, targetPitchDeg: number) => {
    const outgoing = currentTexRef.current;
    if (!outgoing || reducedMotion) {
      currentTexRef.current = tex;
      loadedUrlRef.current = url;
      transitionRef.current.active = false;
      rigRef.current.targetYaw = targetYawDeg;
      rigRef.current.yaw = targetYawDeg;
      rigRef.current.targetPitch = targetPitchDeg;
      rigRef.current.pitch = targetPitchDeg;
      rigRef.current.targetFov = BASE_FOV;
      rigRef.current.fov = reducedMotion ? BASE_FOV : BASE_FOV + 6;
      rigRef.current.posX = 0;
      rigRef.current.posZ = 0;
      rigRef.current.targetX = 0;
      rigRef.current.targetZ = 0;
      rigRef.current.walkGoalActive = false;
      setLoadedUrl(url);
      setActiveHotspotId(null);
      return;
    }

    audioRef.current?.triggerTransitionWhoosh();
    const tr = transitionRef.current;
    const wasActive = tr.active;
    tr.outgoingTex = wasActive && tr.incomingTex ? tr.incomingTex : outgoing;
    tr.active = true;
    tr.progress = 0;
    tr.duration = MORPH_DURATION;
    tr.direction = direction;
    tr.incomingTex = tex;
    tr.targetUrl = url;
    tr.startYaw = rigRef.current.yaw;
    tr.targetYaw = targetYawDeg;
    tr.startPitch = rigRef.current.pitch;
    tr.targetPitch = targetPitchDeg;
    tr.startPosX = rigRef.current.posX;
    tr.startPosZ = rigRef.current.posZ;
    rigRef.current.walkGoalActive = false;
    setActiveHotspotId(null);
  }, [reducedMotion]);

  const onMorphFinish = useCallback((url: string, tex: Texture) => {
    currentTexRef.current = tex;
    loadedUrlRef.current = url;
    setLoadedUrl(url);
  }, []);

  useEffect(() => {
    if (!panorama || !targetUrl) return;
    let cancelled = false;
    const pending = pendingNavRef.current;
    const inferredDir: "next" | "prev" = pending && pending.poiId === stop.poiId
      ? pending.direction
      : (stop.order < lastSeqOrderRef.current ? "prev" : "next");
    pendingNavRef.current = null;
    lastSeqOrderRef.current = stop.order;

    if (transitionRef.current.active && transitionRef.current.targetUrl === targetUrl) return;
    if (loadedUrlRef.current === targetUrl && currentTexRef.current) return;

    loadTextureAsync(targetUrl)
      .then((tex) => {
        if (cancelled) return;
        if (loadedUrlRef.current === targetUrl && currentTexRef.current) return;
        beginMorphTo(targetUrl, tex, inferredDir, panorama.initialYawDeg, panorama.initialPitchDeg);
      })
      .catch(() => {
        if (!cancelled) setFailedUrl(targetUrl);
      });

    for (const neighbor of [nextStop, prevStop]) {
      const np = neighbor ? getVRPanorama(neighbor.poiId) : undefined;
      if (!np) continue;
      const nUrl = resolveAssetUrl(np.panoramaPath);
      if (!textureCache.current.has(nUrl)) {
        void loadTextureAsync(nUrl).catch(() => {});
      }
    }

    return () => { cancelled = true; };
  }, [beginMorphTo, loadTextureAsync, nextStop, panorama, prevStop, stop.order, stop.poiId, targetUrl]);

  useEffect(() => {
    const cache = textureCache.current;
    return () => {
      cache.forEach((tex) => tex.dispose());
      cache.clear();
    };
  }, []);

  const walkToStop = useCallback((direction: "prev" | "next", poiId: POIId) => {
    const destPanorama = getVRPanorama(poiId);
    if (!destPanorama) {
      onNavigateStop(poiId);
      return;
    }
    const destUrl = resolveAssetUrl(destPanorama.panoramaPath);
    pendingNavRef.current = { poiId, direction };
    setActiveHotspotId(null);
    setShowHint(false);

    loadTextureAsync(destUrl)
      .then((tex) => {
        beginMorphTo(destUrl, tex, direction, destPanorama.initialYawDeg, destPanorama.initialPitchDeg);
        onNavigateStop(poiId);
      })
      .catch(() => {
        onNavigateStop(poiId);
      });
  }, [beginMorphTo, loadTextureAsync, onNavigateStop]);

  const jumpToStopFromMinimap = useCallback((poiId: POIId) => {
    if (poiId === stop.poiId) return;
    const target = stops.find((s) => s.poiId === poiId);
    if (!target) return;
    walkToStop(target.order < stop.order ? "prev" : "next", poiId);
  }, [stop.order, stop.poiId, stops, walkToStop]);

  const resetViewAndPosition = useCallback(() => {
    rigRef.current.targetYaw = panorama?.initialYawDeg ?? 0;
    rigRef.current.targetPitch = panorama?.initialPitchDeg ?? 4;
    rigRef.current.targetFov = BASE_FOV;
    rigRef.current.targetX = 0;
    rigRef.current.targetZ = 0;
    rigRef.current.walkGoalActive = false;
  }, [panorama?.initialPitchDeg, panorama?.initialYawDeg]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
      if (k === "escape") {
        if (activeHotspotId) setActiveHotspotId(null);
        else onClose();
        return;
      }
      if (k === "r") { resetViewAndPosition(); return; }
      if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysRef.current.add(k);
        setShowHint(false);
        if (["q", "e", "arrowleft", "arrowright"].includes(k)) onAutoLookChange(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current.delete(e.key.toLowerCase()); };
    const onBlur = () => {
      keysRef.current.clear();
      padMoveRef.current = { forward: false, back: false, left: false, right: false };
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [activeHotspotId, onAutoLookChange, onClose, resetViewAndPosition]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a, .vr-hotspot-card, .vr-walk-pad, .vr-minimap")) return;
    rigRef.current.dragging = true;
    rigRef.current.lastX = e.clientX;
    rigRef.current.lastY = e.clientY;
    setShowHint(false);
    setActiveHotspotId(null);
    onAutoLookChange(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      const relY = (e.clientY - rect.top) / Math.max(rect.height, 1);
      const overControl = Boolean((e.target as HTMLElement).closest("button, a, .vr-hotspot-card, .vr-walk-pad, .vr-hud-top, .vr-minimap"));
      if (!rigRef.current.dragging && !overControl && relY > 0.56 && !transitionRef.current.active) {
        setGroundCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top, visible: true });
      } else if (groundCursor.visible) {
        setGroundCursor((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }
    }

    if (!rigRef.current.dragging) return;
    const dx = e.clientX - rigRef.current.lastX;
    const dy = e.clientY - rigRef.current.lastY;
    rigRef.current.lastX = e.clientX;
    rigRef.current.lastY = e.clientY;
    const sensitivity = rigRef.current.fov / 420;
    rigRef.current.targetYaw -= dx * sensitivity;
    rigRef.current.targetPitch = clamp(rigRef.current.targetPitch + dy * sensitivity, -65, 70);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    rigRef.current.dragging = false;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
  };

  const onPointerLeave = () => {
    setGroundCursor((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a, .vr-hotspot-card, .vr-walk-pad, .vr-hud-top, .vr-minimap")) return;
    const stage = stageRef.current;
    if (!stage || transitionRef.current.active) return;
    const rect = stage.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / Math.max(rect.height, 1);
    if (relY <= 0.42) return;

    const ndcX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ndcY = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    const aspect = rect.width / Math.max(rect.height, 1);
    const rig = rigRef.current;
    const tanHalf = Math.tan(((rig.fov * Math.PI) / 180) * 0.5);
    const vx = ndcX * aspect * tanHalf;
    const vy = ndcY * tanHalf;
    const vz = -1;

    const pitchRad = (rig.pitch * Math.PI) / 180;
    const yawRad = (rig.yaw * Math.PI) / 180;
    const rx = vx;
    const rz = vy * Math.sin(pitchRad) + vz * Math.cos(pitchRad);
    const wx = rx * Math.cos(-yawRad) + rz * Math.sin(-yawRad);
    const wz = -rx * Math.sin(-yawRad) + rz * Math.cos(-yawRad);
    const hLen = Math.hypot(wx, wz);
    if (hLen < 1e-4) return;

    const stepDist = 14 + clamp(1 - relY, 0, 0.58) * 16;
    let gx = rig.posX + (wx / hLen) * stepDist;
    let gz = rig.posZ + (wz / hLen) * stepDist;
    const gr = Math.hypot(gx, gz);
    if (gr > MAX_WALK_RADIUS) {
      gx = (gx / gr) * MAX_WALK_RADIUS;
      gz = (gz / gr) * MAX_WALK_RADIUS;
    }
    rig.targetX = gx;
    rig.targetZ = gz;
    rig.walkGoalActive = true;
    setShowHint(false);
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    setShowHint(false);
    rigRef.current.targetFov = clamp(rigRef.current.targetFov + e.deltaY * 0.04, 38, 92);
  };

  const bindPadDir = (dir: MoveDir) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      padMoveRef.current[dir] = true;
      setShowHint(false);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      padMoveRef.current[dir] = false;
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    },
    onPointerCancel: () => { padMoveRef.current[dir] = false; },
    onLostPointerCapture: () => { padMoveRef.current[dir] = false; },
  });

  const registerHotspotRef = useCallback((id: string) => (el: HTMLDivElement | null) => {
    if (el) hotspotElsRef.current.set(id, el);
    else hotspotElsRef.current.delete(id);
  }, []);

  const hotspots = panorama?.hotspots ?? [];
  const stopName = getLocalizedPoiName(locale, stop.poiId, stop.label);
  const nextName = nextStop ? getLocalizedPoiName(locale, nextStop.poiId, nextStop.label) : "";
  const prevName = prevStop ? getLocalizedPoiName(locale, prevStop.poiId, prevStop.label) : "";

  return (
    <div
      ref={stageRef}
      className="vr-stage"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      onDoubleClick={onDoubleClick}
      onWheel={onWheel}
      role="region"
      aria-label={`${stopName} — 360° VR`}
    >
      <Canvas
        camera={{ fov: BASE_FOV, near: 0.1, far: 1000, position: [0, 0, 0] }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
        fallback={<p className="a3d-webgl-fallback">WebGL is unavailable for 360° VR view.</p>}
      >
        <PhotosphereScene
          currentTexRef={currentTexRef}
          transitionRef={transitionRef}
          rigRef={rigRef}
          keysRef={keysRef}
          padMoveRef={padMoveRef}
          audioRef={audioRef}
          timeOfDay={timeOfDay}
          autoLook={autoLook}
          hotspots={hotspots}
          hotspotElsRef={hotspotElsRef}
          chevronElsRef={chevronElsRef}
          bloomRef={bloomRef}
          hasNextStop={Boolean(nextStop)}
          hasPrevStop={Boolean(prevStop)}
          activeHotspotId={activeHotspotId}
          onHeading={setHeading}
          onMorphFinish={onMorphFinish}
          reducedMotion={reducedMotion}
        />
      </Canvas>

      {/* Live interactive radar mini-map synced to headingDeg */}
      <VRMinimap
        stops={stops}
        connections={connections}
        activePoiId={stop.poiId}
        headingDeg={heading}
        onJumpToStop={jumpToStopFromMinimap}
      />

      {/* Sibling DOM projection layer (zero Drei <Html> portals) */}
      <div className="vr-overlay-layer" aria-label="Landmark hotspots and walk portals">
        {hotspots.map((hs) => {
          const active = hs.id === activeHotspotId;
          const loc = getLocalizedHotspot(locale, hs);
          return (
            <div
              key={hs.id}
              ref={registerHotspotRef(hs.id)}
              className={`vr-projected-item vr-hotspot-wrap${active ? " is-active" : ""}`}
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <button
                type="button"
                className={`vr-hotspot-pin${active ? " is-active" : ""}`}
                onClick={(e) => { e.stopPropagation(); setActiveHotspotId(active ? null : hs.id); }}
                aria-expanded={active}
                aria-label={`${loc.title}: ${loc.detail}`}
              >
                <InfoIcon aria-hidden="true" />
              </button>
              {active ? (
                <div className="vr-hotspot-card" role="dialog" aria-label={loc.title} onClick={(e) => e.stopPropagation()}>
                  <div className="vr-hotspot-head">
                    <strong>{loc.title}</strong>
                    <button type="button" onClick={() => setActiveHotspotId(null)} aria-label="Close">
                      <XIcon aria-hidden="true" />
                    </button>
                  </div>
                  <p>{loc.detail}</p>
                  <button
                    type="button"
                    className="vr-hotspot-listen"
                    onClick={() => onSpeakText(`${loc.title}. ${loc.detail}`)}
                  >
                    <Volume2Icon aria-hidden="true" />
                    <span>{t(locale, "listenHotspot")}</span>
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}

        {nextStop ? (
          <button
            ref={(el) => { chevronElsRef.current.next = el; }}
            type="button"
            className="vr-projected-item vr-nav-chevron is-forward"
            style={{ opacity: 0, pointerEvents: "none" }}
            onClick={(e) => { e.stopPropagation(); walkToStop("next", nextStop.poiId); }}
            aria-label={`${t(locale, "walkTo")} ${pad(nextStop.order)} ${nextName}`}
          >
            <ArrowUpIcon aria-hidden="true" />
            <span>{t(locale, "walkTo")} {pad(nextStop.order)} {nextName}</span>
          </button>
        ) : null}

        {prevStop ? (
          <button
            ref={(el) => { chevronElsRef.current.prev = el; }}
            type="button"
            className="vr-projected-item vr-nav-chevron is-back"
            style={{ opacity: 0, pointerEvents: "none" }}
            onClick={(e) => { e.stopPropagation(); walkToStop("prev", prevStop.poiId); }}
            aria-label={`${t(locale, "backTo")} ${pad(prevStop.order)} ${prevName}`}
          >
            <ArrowDownIcon aria-hidden="true" />
            <span>{t(locale, "backTo")} {pad(prevStop.order)} {prevName}</span>
          </button>
        ) : null}
      </div>

      {/* Double-click ground step cursor */}
      <div
        className={`vr-ground-cursor${groundCursor.visible ? " is-visible" : ""}`}
        style={{ left: `${groundCursor.x}px`, top: `${groundCursor.y}px` }}
        aria-hidden="true"
      />

      {/* Warm sunlit optical bloom during dual-sphere morph transitions */}
      <div ref={bloomRef} className="vr-motion-bloom" style={{ opacity: 0 }} aria-hidden="true" />

      {/* Top-end compact VR HUD */}
      <div className="vr-hud-top">
        <span className="vr-compass" dir="ltr" aria-live="off">
          <CompassIcon aria-hidden="true" />
          {compassLabel(heading)}
        </span>
        <div className="vr-tools">
          <button
            type="button"
            className={`vr-tool-btn${soundEnabled ? " is-active" : ""}`}
            onClick={onSoundToggle}
            aria-pressed={soundEnabled}
            aria-label={t(locale, soundEnabled ? "soundOn" : "soundOff")}
            title={t(locale, soundEnabled ? "soundOn" : "soundOff")}
          >
            {soundEnabled ? <Volume2Icon aria-hidden="true" /> : <VolumeXIcon aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={`vr-tool-btn${autoLook ? " is-active" : ""}`}
            onClick={() => onAutoLookChange(!autoLook)}
            aria-label={t(locale, autoLook ? "auto360Pause" : "auto360Start")}
            title={t(locale, autoLook ? "auto360Pause" : "auto360Start")}
          >
            {autoLook ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="vr-tool-btn"
            onClick={() => { rigRef.current.targetFov = clamp(rigRef.current.targetFov - 10, 38, 90); }}
            aria-label={t(locale, "vrZoomIn")}
            title="+"
          >
            <PlusIcon aria-hidden="true" />
          </button>
          <button
            type="button"
            className="vr-tool-btn"
            onClick={() => { rigRef.current.targetFov = clamp(rigRef.current.targetFov + 10, 38, 90); }}
            aria-label={t(locale, "vrZoomOut")}
            title="−"
          >
            <MinusIcon aria-hidden="true" />
          </button>
          <button
            type="button"
            className="vr-tool-btn"
            onClick={resetViewAndPosition}
            aria-label={t(locale, "resetView")}
            title={t(locale, "resetView")}
          >
            <RotateCcwIcon aria-hidden="true" />
          </button>
          <button
            type="button"
            className="vr-tool-btn"
            onClick={toggleFullscreen}
            aria-label={t(locale, isFullscreen ? "fullscreenExit" : "fullscreenEnter")}
            title={t(locale, isFullscreen ? "fullscreenExit" : "fullscreenEnter")}
          >
            {isFullscreen ? <Minimize2Icon aria-hidden="true" /> : <Maximize2Icon aria-hidden="true" />}
          </button>
          {streetViewUrl ? (
            <a
              href={streetViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="vr-streetview-link"
              title={t(locale, "openStreetView")}
            >
              <span>{t(locale, "streetViewShort")}</span>
              <ExternalLinkIcon aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>

      {/* Bottom-end on-screen 3x3 D-pad */}
      <div className="vr-walk-pad" dir="ltr" role="group" aria-label="Walk inside landmark controls">
        <span className="vr-pad-spacer" aria-hidden="true" />
        <button type="button" className="vr-pad-btn" aria-label={t(locale, "vrStepForward")} title="W / ↑" {...bindPadDir("forward")}>
          <ArrowUpIcon aria-hidden="true" />
        </button>
        <span className="vr-pad-spacer" aria-hidden="true" />
        <button type="button" className="vr-pad-btn" aria-label={t(locale, "vrStepLeft")} title="A" {...bindPadDir("left")}>
          <ArrowLeftIcon aria-hidden="true" />
        </button>
        <button
          type="button"
          className="vr-pad-btn is-center"
          onClick={(e) => { e.stopPropagation(); resetViewAndPosition(); }}
          aria-label={t(locale, "resetView")}
          title="R"
        >
          <i aria-hidden="true" />
        </button>
        <button type="button" className="vr-pad-btn" aria-label={t(locale, "vrStepRight")} title="D" {...bindPadDir("right")}>
          <ArrowRightIcon aria-hidden="true" />
        </button>
        <span className="vr-pad-spacer" aria-hidden="true" />
        <button type="button" className="vr-pad-btn" aria-label={t(locale, "vrStepBackward")} title="S / ↓" {...bindPadDir("back")}>
          <ArrowDownIcon aria-hidden="true" />
        </button>
        <span className="vr-pad-spacer" aria-hidden="true" />
      </div>

      {showHint && !loading && !loadFailed ? (
        <p className="vr-hint" role="status">
          {t(locale, "vrHint")}
        </p>
      ) : null}

      {loading ? (
        <div className="vr-loading" role="status">
          <i className="a3d-indeterminate" aria-hidden="true" />
          <span>{t(locale, "vrLoading")} {stopName} {t(locale, "vrLoadingSuffix")}</span>
        </div>
      ) : null}

      {loadFailed ? (
        <div className="vr-error" role="alert">
          <p>{t(locale, "vrError")} {stopName}.</p>
          <button type="button" onClick={onClose}>{t(locale, "returnToResult")}</button>
        </div>
      ) : null}
    </div>
  );
}
