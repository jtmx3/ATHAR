"use client";

import { Environment, Lightformer, Line, Sky } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ClampToEdgeWrapping,
  Color,
  Euler,
  Float32BufferAttribute,
  IcosahedronGeometry,
  InstancedMesh,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
} from "three";

import { PROTOTYPE_JOURNEY_LAYOUT, type Journey3DConnection, type Journey3DViewModel, type LocalPosition3D } from "@/lib/journey/spatial/journey-3d-view-model";
import type { POIId } from "@/lib/journey/types";
import { getJourneyLandmarkAssets, getLandmarkAsset } from "@/lib/journey/three/petra-landmark-assets";
import { SceneHtml, SceneOverlayProvider } from "./scene-html";
import { PetraLandmark, type LandmarkLoadStatus } from "./landmarks/petra-landmark";
import { GroundBlob } from "./scene-grounding";
import { journeyVisualRadius, overviewShot, stopShot, type CameraShot, type CinematicStop, type PlaybackState } from "@/lib/journey/three/cinematic-playback";
import { CinematicJourneyController } from "./cinematic/cinematic-journey-controller";
import type { TimeOfDay } from "@/lib/journey/three/vr-audio-engine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
function resolveAssetUrl(path: string) {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}

const pad = (order: number) => String(order).padStart(2, "0");

const TIME_PALETTE: Record<TimeOfDay, {
  haze: string;
  bg: string;
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  fillColor: string;
  fillIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambient: number;
  turbidity: number;
  rayleigh: number;
  terrainTint: string;
}> = {
  day: {
    haze: "#dfcbb4",
    bg: "#dfcbb4",
    sunPos: [-45, 22, 32],
    sunColor: "#ffe4c2",
    sunIntensity: 1.65,
    fillColor: "#bed5eb",
    fillIntensity: 0.38,
    hemiSky: "#b9d4ee",
    hemiGround: "#7d4f3a",
    hemiIntensity: 0.65,
    ambient: 0.14,
    turbidity: 5.5,
    rayleigh: 1.35,
    terrainTint: "#ffffff",
  },
  sunset: {
    haze: "#c67e61",
    bg: "#b86b52",
    sunPos: [-62, 6.2, 26],
    sunColor: "#ff9b5e",
    sunIntensity: 1.9,
    fillColor: "#8f8ec4",
    fillIntensity: 0.42,
    hemiSky: "#e09270",
    hemiGround: "#5e3326",
    hemiIntensity: 0.58,
    ambient: 0.12,
    turbidity: 10.5,
    rayleigh: 2.35,
    terrainTint: "#ffdbc2",
  },
  night: {
    haze: "#1b2742",
    bg: "#121b33",
    sunPos: [38, 42, -26],
    sunColor: "#9ec0f5",
    sunIntensity: 1.08,
    fillColor: "#3e588c",
    fillIntensity: 0.56,
    hemiSky: "#4c6aa6",
    hemiGround: "#2e1e18",
    hemiIntensity: 0.72,
    ambient: 0.36,
    turbidity: 2,
    rayleigh: 0.4,
    terrainTint: "#99b0d6",
  },
};

/* ------------------------------------------- Deterministic Noise & PBR Maps */

function hash2(x: number, y: number, seed = 1): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 0xffffffff;
}

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

function valueNoise2D(x: number, y: number, period = 0, seed = 1): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const wrap = (n: number) => (period > 0 ? ((n % period) + period) % period : n);
  const x0 = wrap(xi);
  const x1 = wrap(xi + 1);
  const y0 = wrap(yi);
  const y1 = wrap(yi + 1);
  return lerp(
    lerp(hash2(x0, y0, seed), hash2(x1, y0, seed), u),
    lerp(hash2(x0, y1, seed), hash2(x1, y1, seed), u),
    v,
  );
}

function fbm2D(x: number, y: number, octaves = 5, period = 0, seed = 1): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, y * freq, period > 0 ? period * freq : 0, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function ridgedFbm2D(x: number, y: number, octaves = 5, seed = 7): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let n = 1 - Math.abs(valueNoise2D(x * freq, y * freq, 0, seed + i * 47) * 2 - 1);
    n = n * n * weight;
    weight = clamp(n * 1.9, 0.25, 1);
    sum += n * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

type TerrainPBRMaps = {
  albedo: CanvasTexture;
  normal: CanvasTexture;
  roughness: CanvasTexture;
  aerialMask: CanvasTexture;
};

let cachedTerrainMaps: TerrainPBRMaps | null = null;

function getTerrainPBRMaps(): TerrainPBRMaps {
  if (cachedTerrainMaps) return cachedTerrainMaps;
  const size = 512;
  const height = new Float32Array(size * size);

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext("2d")!;
  const albedoImg = albedoCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  const roughImg = roughCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const coarse = fbm2D(u * 6, v * 6, 4, 6, 13);
      const medium = fbm2D(u * 18, v * 18, 4, 18, 53);
      const fine = fbm2D(u * 48, v * 48, 2, 48, 97);
      const ripple = Math.sin((v * 10 + coarse * 0.9) * Math.PI * 2) * 0.5 + 0.5;

      const h = coarse * 0.44 + medium * 0.34 + fine * 0.14 + ripple * 0.08;
      const p = y * size + x;
      height[p] = h;

      const lum = clamp(232 + (h - 0.5) * 34, 198, 255);
      const idx = p * 4;
      albedoImg.data[idx] = Math.round(lum);
      albedoImg.data[idx + 1] = Math.round(lum * 0.985);
      albedoImg.data[idx + 2] = Math.round(lum * 0.96);
      albedoImg.data[idx + 3] = 255;

      const rVal = Math.round(clamp((0.86 + (1 - medium) * 0.12) * 255, 205, 252));
      roughImg.data[idx] = rVal;
      roughImg.data[idx + 1] = rVal;
      roughImg.data[idx + 2] = rVal;
      roughImg.data[idx + 3] = 255;
    }
  }
  albedoCtx.putImageData(albedoImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const normCanvas = document.createElement("canvas");
  normCanvas.width = normCanvas.height = size;
  const normCtx = normCanvas.getContext("2d")!;
  const normImg = normCtx.createImageData(size, size);
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  const strength = 2.8;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1))) * strength;
      const dy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1))) * strength;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      const idx = (y * size + x) * 4;
      normImg.data[idx] = Math.round(clamp((-dx * invLen * 0.5 + 0.5) * 255, 0, 255));
      normImg.data[idx + 1] = Math.round(clamp((-dy * invLen * 0.5 + 0.5) * 255, 0, 255));
      normImg.data[idx + 2] = Math.round(clamp((invLen * 0.5 + 0.5) * 255, 0, 255));
      normImg.data[idx + 3] = 255;
    }
  }
  normCtx.putImageData(normImg, 0, 0);

  // Soft feathered radial mask so the overhead orthophoto melts invisibly into surrounding ridges
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = maskCanvas.height = 256;
  const maskCtx = maskCanvas.getContext("2d")!;
  const grad = maskCtx.createRadialGradient(128, 128, 28, 128, 128, 124);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.45, "#ececec");
  grad.addColorStop(0.75, "#707070");
  grad.addColorStop(1, "#000000");
  maskCtx.fillStyle = grad;
  maskCtx.fillRect(0, 0, 256, 256);

  const setup = (canvas: HTMLCanvasElement, colorSpace: typeof SRGBColorSpace | typeof LinearSRGBColorSpace) => {
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = colorSpace;
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
    tex.repeat.set(32, 32);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  const aerialMask = new CanvasTexture(maskCanvas);
  aerialMask.colorSpace = LinearSRGBColorSpace;
  aerialMask.wrapS = ClampToEdgeWrapping;
  aerialMask.wrapT = ClampToEdgeWrapping;

  cachedTerrainMaps = {
    albedo: setup(albedoCanvas, SRGBColorSpace),
    normal: setup(normCanvas, LinearSRGBColorSpace),
    roughness: setup(roughCanvas, LinearSRGBColorSpace),
    aerialMask,
  };
  return cachedTerrainMaps;
}

/* --------------------------------- High-Res Sculpted Petra Canyon Terrain */

function sampleCanyonHeight(x: number, z: number, extentRadius: number): number {
  const dist = Math.hypot(x, z);
  const flatRadius = extentRadius * 1.08;
  if (dist <= flatRadius) return 0;

  const rampWidth = Math.max(extentRadius * 1.65, 28);
  const u = clamp((dist - flatRadius) / rampWidth, 0, 1);
  const smooth = u * u * (3 - 2 * u);

  const scale = 0.0135 * (40 / Math.max(20, extentRadius));
  const wx = fbm2D(x * scale * 0.9, z * scale * 0.9, 3, 0, 19) * 18;
  const wz = fbm2D(x * scale * 0.9 + 5.2, z * scale * 0.9 + 1.3, 3, 0, 29) * 18;

  const ridge = ridgedFbm2D((x + wx) * scale, (z + wz) * scale, 5, 7);
  const macro = fbm2D(x * scale * 0.55, z * scale * 0.55, 4, 0, 41);
  const detail = fbm2D(x * scale * 3.1, z * scale * 3.1, 3, 0, 61) - 0.5;

  const angleFactor = z < 0 ? 1.28 : 0.85 + Math.abs(Math.sin(Math.atan2(z, x))) * 0.22;
  const maxHeight = Math.max(24, extentRadius * 0.92);

  let h = (ridge * 0.72 + macro * 0.28 + detail * 0.09) * smooth * angleFactor;
  if (h > 0.12) {
    const strataLevels = 7.5;
    const terraced = Math.floor(h * strataLevels) / strataLevels;
    const frac = (h * strataLevels) - Math.floor(h * strataLevels);
    const stepEase = frac * frac * (3 - 2 * frac);
    h = lerp(h, terraced + stepEase / strataLevels, 0.22);
  }

  return Math.max(0, h * maxHeight);
}

function buildCanyonTerrainGeometry(size: number, extentRadius: number): PlaneGeometry {
  const segments = 192;
  const geometry = new PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);

  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, sampleCanyonHeight(x, z, extentRadius));
  }
  geometry.computeVertexNormals();

  const norm = geometry.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  const sandFloor = new Color("#d0b394");
  const talus = new Color("#b57a5c");
  const bandA = new Color("#9c5340");
  const bandB = new Color("#c48962");
  const bandC = new Color("#7b3d31");
  const bandD = new Color("#d4af8f");
  const rock = new Color();
  const finalCol = new Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const slope = 1 - clamp(norm.getY(i), 0, 1);

    const n = fbm2D(x * 0.04, z * 0.04, 3, 0, 83);
    const strataWave = Math.sin(y * 0.65 + n * 3.8) * 0.5 + 0.5;
    const fineBand = Math.sin(y * 2.1 + n * 6.5) * 0.5 + 0.5;

    if (strataWave < 0.35) rock.copy(bandC).lerp(bandA, strataWave / 0.35);
    else if (strataWave < 0.72) rock.copy(bandA).lerp(bandB, (strataWave - 0.35) / 0.37);
    else rock.copy(bandB).lerp(bandD, (strataWave - 0.72) / 0.28);
    rock.lerp(bandC, fineBand * 0.14);

    const elevationBlend = clamp(y / Math.max(8, extentRadius * 0.22), 0, 1);
    const cliffBlend = clamp((slope - 0.06) / 0.34, 0, 1);
    finalCol.copy(sandFloor).lerp(talus, elevationBlend * 0.75).lerp(rock, Math.max(cliffBlend, elevationBlend * 0.62));

    const ao = clamp(0.84 + Math.min(1, y / 18) * 0.16 - slope * 0.14, 0.7, 1.0);
    colors[i * 3] = finalCol.r * ao;
    colors[i * 3 + 1] = finalCol.g * ao;
    colors[i * 3 + 2] = finalCol.b * ao;
  }

  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

/* ------------------------------------------- Natural Scattered Rock Boulders */

function buildBoulderGeometry(): IcosahedronGeometry {
  const geo = new IcosahedronGeometry(1, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = fbm2D(x * 1.4 + y * 0.9, z * 1.4 - y * 0.6, 4, 0, 17);
    const strata = Math.sin(y * 5.2 + n1 * 2.8) * 0.07;
    const disp = 0.72 + n1 * 0.52 + strata;
    const sy = y < -0.15 ? y * 0.7 : y;
    pos.setXYZ(i, x * disp, sy * disp * 0.75, z * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

function CanyonBoulders({ extentRadius, center, maps, tint }: { extentRadius: number; center: LocalPosition3D; maps: TerrainPBRMaps; tint: string }) {
  const meshRef = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => buildBoulderGeometry(), []);
  const count = 85;

  useEffect(() => () => { geometry.dispose(); }, [geometry]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummyMatrix = new Matrix4();
    const pos = new Vector3();
    const rot = new Euler();
    const quat = new Quaternion();
    const scale = new Vector3();
    const tones = [new Color("#9e624c"), new Color("#b67e61"), new Color("#8a503f"), new Color("#c59576")];

    for (let i = 0; i < count; i++) {
      const u = hash2(i, 11, 202);
      const v = hash2(i, 23, 202);
      const angle = u * Math.PI * 2;
      const dist = extentRadius * (1.06 + v * 1.45);
      const x = center[0] + Math.cos(angle) * dist;
      const z = center[2] + Math.sin(angle) * dist;
      const y = sampleCanyonHeight(x - center[0], z - center[2], extentRadius);
      const s = 0.8 + hash2(i, 37, 202) * 3.4;

      pos.set(x, y - s * 0.2, z);
      rot.set((hash2(i, 41, 202) - 0.5) * 0.35, hash2(i, 43, 202) * Math.PI * 2, (hash2(i, 47, 202) - 0.5) * 0.3);
      quat.setFromEuler(rot);
      scale.set(s * (0.9 + hash2(i, 53, 202) * 0.7), s * (0.45 + hash2(i, 59, 202) * 0.65), s * (0.85 + hash2(i, 61, 202) * 0.6));
      dummyMatrix.compose(pos, quat, scale);
      mesh.setMatrixAt(i, dummyMatrix);
      mesh.setColorAt(i, tones[i % tones.length]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [center, extentRadius]);

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial
        color={tint}
        map={maps.albedo}
        normalMap={maps.normal}
        normalScale={new Vector2(1.1, 1.1)}
        roughnessMap={maps.roughness}
        roughness={1}
        metalness={0}
      />
    </instancedMesh>
  );
}

function NightStarfield({ radius }: { radius: number }) {
  const geometry = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = hash2(i, 7, 901);
      const v = hash2(i, 13, 901);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.15 + v * 0.85);
      const r = radius;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    return geo;
  }, [radius]);

  useEffect(() => () => { geometry.dispose(); }, [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#e8f0ff" size={1.4} sizeAttenuation={false} transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

/** Petra canyon environment supporting Day, Sunset, Petra by Night, and overhead 2K aerial orthophoto floor. */
function PetraEnvironment({ extentRadius, center, timeOfDay }: { extentRadius: number; center: LocalPosition3D; timeOfDay: TimeOfDay }) {
  const invalidate = useThree((s) => s.invalidate);
  const size = Math.max(180, extentRadius * 12);
  const aerialSize = Math.max(128, extentRadius * 3.8);
  const maps = useMemo(() => getTerrainPBRMaps(), []);
  const canyonGeometry = useMemo(() => buildCanyonTerrainGeometry(size, extentRadius), [size, extentRadius]);
  const normalScale = useMemo(() => new Vector2(1.35, 1.35), []);
  const [aerialMap, setAerialMap] = useState<Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new TextureLoader();
    loader.load(
      resolveAssetUrl("/textures/petra-aerial-topdown.webp"),
      (tex) => {
        if (!active) { tex.dispose(); return; }
        tex.colorSpace = SRGBColorSpace;
        tex.minFilter = LinearFilter;
        tex.magFilter = LinearFilter;
        tex.wrapS = ClampToEdgeWrapping;
        tex.wrapT = ClampToEdgeWrapping;
        tex.anisotropy = 8;
        setAerialMap(tex);
        invalidate();
      },
      undefined,
      () => {},
    );
    return () => { active = false; };
  }, [invalidate]);

  useEffect(() => () => { aerialMap?.dispose(); }, [aerialMap]);
  useEffect(() => () => { canyonGeometry.dispose(); }, [canyonGeometry]);
  useEffect(() => { invalidate(); }, [invalidate, timeOfDay]);

  const pal = TIME_PALETTE[timeOfDay];

  return (
    <>
      <color attach="background" args={[pal.bg]} />
      {timeOfDay === "night" ? (
        <NightStarfield radius={Math.max(400, extentRadius * 10)} />
      ) : (
        <Sky
          distance={Math.max(4500, extentRadius * 60)}
          sunPosition={pal.sunPos}
          turbidity={pal.turbidity}
          rayleigh={pal.rayleigh}
          mieCoefficient={0.006}
          mieDirectionalG={0.82}
        />
      )}
      <fog attach="fog" args={[pal.haze, extentRadius * 3.6, extentRadius * 12.5]} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={timeOfDay === "night" ? 0.35 : 1.25} color={pal.hemiSky} scale={[28, 16, 1]} position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="circle" intensity={timeOfDay === "night" ? 0.45 : 2.3} color={pal.sunColor} scale={6} position={[-14, 9, 10]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={timeOfDay === "night" ? 0.25 : 0.7} color={pal.hemiGround} scale={[28, 28, 1]} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      </Environment>
      <hemisphereLight args={[pal.hemiSky, pal.hemiGround, pal.hemiIntensity]} />
      <ambientLight intensity={pal.ambient} />
      <directionalLight position={pal.sunPos} intensity={pal.sunIntensity} color={pal.sunColor} />
      <directionalLight position={[28, 12, -24]} intensity={pal.fillIntensity} color={pal.fillColor} />

      <mesh geometry={canyonGeometry} position={[center[0], 0, center[2]]}>
        <meshStandardMaterial
          color={pal.terrainTint}
          vertexColors
          map={maps.albedo}
          normalMap={maps.normal}
          normalScale={normalScale}
          roughnessMap={maps.roughness}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Overhead 2K aerial orthophoto floor blended cleanly into the valley basin */}
      {aerialMap ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[center[0], 0.008, center[2]]} renderOrder={-1}>
          <planeGeometry args={[aerialSize, aerialSize]} />
          <meshStandardMaterial
            color={pal.terrainTint}
            map={aerialMap}
            alphaMap={maps.aerialMask}
            transparent
            opacity={timeOfDay === "night" ? 0.72 : 0.92}
            depthWrite={false}
            roughness={0.96}
            metalness={0}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ) : null}

      <CanyonBoulders extentRadius={extentRadius} center={center} maps={maps} tint={pal.terrainTint} />
    </>
  );
}

const lift = (points: LocalPosition3D[]) => points.map(([x, y, z]) => [x, y + 0.09, z] as [number, number, number]);
const near = (a: LocalPosition3D | undefined, b: LocalPosition3D) => Boolean(a) && Math.hypot(a![0] - b[0], a![2] - b[2]) < 0.05;

/** High-contrast sandstone/terracotta route spine with spaced direction chevrons & Petra-by-Night candle lanterns. */
function JourneyRoute({ connection, emphasized, timeOfDay }: { connection: Journey3DConnection; emphasized: boolean; timeOfDay: TimeOfDay }) {
  const points = useMemo(() => lift(connection.points), [connection.points]);
  const markers = useMemo(() => {
    const cues: { position: [number, number, number]; yaw: number }[] = [];
    const lanterns: [number, number, number][] = [];
    if (points.length < 2) return { cues, lanterns };

    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
      const dx = b[0] - a[0];
      const dz = b[2] - a[2];
      const nx = len > 0.001 ? -dz / len : 0;
      const nz = len > 0.001 ? dx / len : 1;

      const cueSteps = Math.max(1, Math.min(3, Math.floor(len / 9)));
      for (let c = 1; c <= cueSteps; c++) {
        const t = c / (cueSteps + 1);
        cues.push({ position: [a[0] + dx * t, 0.16, a[2] + dz * t], yaw });
      }

      const lanternSteps = Math.max(2, Math.floor(len / 4.2));
      for (let k = 1; k < lanternSteps; k++) {
        const t = k / lanternSteps;
        const side = k % 2 === 0 ? 0.55 : -0.55;
        lanterns.push([a[0] + dx * t + nx * side, 0.12, a[2] + dz * t + nz * side]);
      }
    }
    return { cues, lanterns };
  }, [points]);

  if (points.length < 2) return null;
  const visual = connection.kind === "visual-connection";
  const isNight = timeOfDay === "night";
  const glowColor = isNight ? "#ffbe63" : emphasized ? "#fff4dc" : "#f5e2c4";
  const lineColor = isNight ? (emphasized ? "#ffe3a3" : "#ff9b3d") : (emphasized ? "#fff4dc" : "#873d2c");

  return (
    <group>
      <Line points={points} color={glowColor} lineWidth={emphasized ? 10.5 : isNight ? 9 : 8} transparent opacity={isNight ? 0.52 : 0.48} depthWrite={false} />
      <Line points={points} color={lineColor} lineWidth={emphasized ? 5.2 : visual ? 3.4 : 4.2}
        dashed={visual} dashSize={0.62} gapSize={0.34} />
      {markers.cues.map((cue, idx) => (
        <group key={idx} position={cue.position} rotation={[0, cue.yaw, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.26, 0.58, 3]} />
            <meshStandardMaterial
              color={isNight ? "#ffd27f" : emphasized ? "#fff4dc" : "#7a3324"}
              emissive={isNight ? "#ff9b3d" : "#000000"}
              emissiveIntensity={isNight ? 1.1 : 0}
              roughness={0.7}
            />
          </mesh>
        </group>
      ))}
      {isNight ? markers.lanterns.map((pos, idx) => (
        <mesh key={`l-${idx}`} position={pos}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshBasicMaterial color={idx % 3 === 0 ? "#ffd88a" : "#ff9d3b"} toneMapped={false} />
        </mesh>
      )) : null}
    </group>
  );
}

function StopLabel({ order, label, selected, onSelect, height, fallback }: {
  order: number; label: string; selected: boolean; onSelect: () => void; height: number; fallback: boolean;
}) {
  return (
    <SceneHtml position={[0, height, 0]} zIndexRange={[20, 0]}>
      <button type="button" onClick={onSelect} aria-pressed={selected}
        aria-label={`Stop ${order}: ${label}${fallback ? ", journey marker" : ", 3D landmark model"}${selected ? ", selected" : ""}`}
        className={`a3d-marker${selected ? " is-selected" : ""}`}>
        <span aria-hidden="true">{pad(order)}</span>
      </button>
    </SceneHtml>
  );
}

function FallbackPlinth({ selected }: { selected: boolean }) {
  const stone = selected ? "#d6af88" : "#c79b76";
  const accent = selected ? "#3d2e26" : "#8c4635";
  return (
    <group scale={selected ? 1.12 : 1}>
      <GroundBlob radius={1.45} opacity={0.42} />
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.65, 0.2, 1.25]} />
        <meshStandardMaterial color="#9e7056" roughness={0.96} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[1.38, 0.14, 1.0]} />
        <meshStandardMaterial color="#b78969" roughness={0.94} />
      </mesh>
      <mesh position={[-0.4, 0.86, 0]}>
        <boxGeometry args={[0.24, 1.08, 0.34]} />
        <meshStandardMaterial color={stone} roughness={0.9} />
      </mesh>
      <mesh position={[0.4, 0.86, 0]}>
        <boxGeometry args={[0.24, 1.08, 0.34]} />
        <meshStandardMaterial color={stone} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.78, -0.05]}>
        <boxGeometry args={[0.56, 0.9, 0.14]} />
        <meshStandardMaterial color="#6e4638" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <boxGeometry args={[1.22, 0.18, 0.44]} />
        <meshStandardMaterial color="#dec09a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.63, 0]}>
        <boxGeometry args={[1.34, 0.1, 0.5]} />
        <meshStandardMaterial color={accent} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.76, 0]}>
        <boxGeometry args={[0.62, 0.16, 0.28]} />
        <meshStandardMaterial color="#e5cca8" roughness={0.88} />
      </mesh>
    </group>
  );
}

function StopMarker({ order, label, position, selected, landmark, onSelect }: {
  order: number; label: string; position: LocalPosition3D; selected: boolean; landmark: boolean; onSelect: () => void;
}) {
  const compact = PROTOTYPE_JOURNEY_LAYOUT.landmarkMarker;
  return (
    <group position={position}>
      {selected ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[landmark ? 0.5 : 1.25, landmark ? 0.62 : 1.42, 48]} />
          <meshBasicMaterial color="#fff2d6" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      {landmark ? (
        <mesh position={[0, compact.height * (selected ? 1.25 : 1) / 2, 0]} scale={selected ? 1.25 : 1} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
          <cylinderGeometry args={[compact.topRadius, compact.radius, compact.height, 16]} />
          <meshStandardMaterial color={selected ? "#31271f" : "#8c3f2c"} roughness={0.7} />
        </mesh>
      ) : (
        <group onClick={(event) => { event.stopPropagation(); onSelect(); }}><FallbackPlinth selected={selected} /></group>
      )}
      <StopLabel order={order} label={label} selected={selected} onSelect={onSelect} fallback={!landmark}
        height={landmark ? compact.labelHeight : 2.25} />
    </group>
  );
}

function markerShot(position: LocalPosition3D): CameraShot {
  const target: LocalPosition3D = [position[0], position[1] + 1.0, position[2]];
  return { target, position: [target[0] + 4, target[1] + 4.4, target[2] + 6.2] };
}

function SceneCameraController({ model, selectedPoiId, playback, sequence, resetVersion, onAdvance, onReady, failed, aerialView }: {
  model: Journey3DViewModel; selectedPoiId: POIId | null; playback: PlaybackState;
  sequence: CinematicStop[]; resetVersion: number; onAdvance: () => void; onReady: () => void; failed: (poiId: POIId) => boolean; aerialView: boolean;
}) {
  const aspect = useThree(({ size }) => size.width / Math.max(1, size.height));
  const invalidate = useThree((s) => s.invalidate);
  const overview = useMemo(() => overviewShot(model, aspect), [model, aspect]);
  const visualRadius = useMemo(() => journeyVisualRadius(model), [model]);
  const aerial = useMemo<CameraShot>(() => {
    const [cx, cy, cz] = model.framing.center;
    const height = Math.max(36, visualRadius * 1.55);
    const zOffset = Math.max(18, visualRadius * 0.78);
    return { target: [cx, cy, cz], position: [cx, cy + height, cz + zOffset] };
  }, [model.framing.center, visualRadius]);
  const selected = model.stops.find((stop) => stop.poiId === selectedPoiId);
  const selectedFailed = Boolean(selected && failed(selected.poiId));
  const manual = useMemo(() => {
    if (aerialView) return aerial;
    if (!selected) return overview;
    return selectedFailed ? markerShot(selected.position) : stopShot(selected, false);
  }, [aerial, aerialView, selected, selectedFailed, overview]);
  const current = sequence[playback.index];
  const currentFailed = Boolean(current && failed(current.stop.poiId));
  const cinematicShot = useMemo(() => current && currentFailed ? markerShot(current.stop.position) : current?.shot, [current, currentFailed]);
  const shot = playback.phase === "overview" ? overview : cinematicShot ?? overview;

  useEffect(() => { invalidate(); }, [aerialView, invalidate]);

  return <CinematicJourneyController state={playback} shot={shot} manualShot={manual}
    resetVersion={resetVersion + (aerialView ? 1000 : 0)} radius={visualRadius} onAdvance={onAdvance} onReady={onReady} />;
}

export default function JourneyThreeScene({
  model,
  selectedPoiId,
  focusedPoiId,
  onSelectStop,
  playback,
  sequence,
  resetVersion,
  onAdvance,
  onReady,
  landmarkStatus,
  onLandmarkStatus,
  timeOfDay = "day",
  aerialView = false,
}: {
  model: Journey3DViewModel;
  selectedPoiId: POIId | null;
  focusedPoiId: POIId | null;
  onSelectStop: (poiId: POIId) => void;
  playback: PlaybackState;
  sequence: CinematicStop[];
  resetVersion: number;
  onAdvance: () => void;
  onReady: () => void;
  landmarkStatus: Partial<Record<POIId, LandmarkLoadStatus>>;
  onLandmarkStatus: (poiId: POIId, status: LandmarkLoadStatus) => void;
  timeOfDay?: TimeOfDay;
  aerialView?: boolean;
}) {
  const visualRadius = useMemo(() => journeyVisualRadius(model), [model]);
  const landmarks = useMemo(() => getJourneyLandmarkAssets(model), [model]);
  const current = sequence[playback.index];
  const focused = model.stops.find((stop) => stop.poiId === focusedPoiId);
  const isolateMarker = (playback.status === "playing" || playback.status === "paused") && playback.phase !== "overview" && current?.isolateMarker;
  return (
    <SceneOverlayProvider>
      <Canvas
        aria-label="Interactive 3D view of the selected journey"
        camera={{ fov: 48, near: 0.1, far: Math.max(800, visualRadius * 16), position: [12, 10, 16] }}
        dpr={[1, 1.5]}
        frameloop="demand"
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance", toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
        fallback={<p className="a3d-webgl-fallback">WebGL is unavailable. Use the journey timeline or map instead.</p>}
      >
        <PetraEnvironment extentRadius={visualRadius} center={model.framing.center} timeOfDay={timeOfDay} />
        {model.connections.map((connection) => (
          <JourneyRoute
            key={connection.legOrder}
            connection={connection}
            emphasized={Boolean(focused) && near(connection.points.at(-1), focused!.position)}
            timeOfDay={timeOfDay}
          />
        ))}
        {landmarks.map(({ asset, position }) => (
          <group key={asset.poiId} position={position}>
            {focused?.poiId === asset.poiId && landmarkStatus[asset.poiId] === "ready" ? (
              <group position={asset.alignment.position}><GroundBlob radius={Math.max(...asset.alignment.scale) * 0.92} opacity={timeOfDay === "night" ? 0.5 : 0.36} color={timeOfDay === "night" ? "#ffbe63" : "#fff0cc"} height={0.01} /></group>
            ) : null}
            <PetraLandmark asset={asset} onStatus={onLandmarkStatus} />
          </group>
        ))}
        {model.stops.filter((stop) => !isolateMarker || stop.poiId === current.stop.poiId).map((stop) => (
          <StopMarker
            key={stop.poiId}
            order={stop.order}
            label={stop.label}
            position={stop.position}
            selected={stop.poiId === focusedPoiId}
            landmark={Boolean(getLandmarkAsset(stop.poiId)) && landmarkStatus[stop.poiId] !== "failed"}
            onSelect={() => onSelectStop(stop.poiId)}
          />
        ))}
        <SceneCameraController model={model} selectedPoiId={selectedPoiId} playback={playback}
          sequence={sequence} resetVersion={resetVersion} onAdvance={onAdvance} onReady={onReady}
          failed={(poiId) => landmarkStatus[poiId] === "failed"} aerialView={aerialView} />
      </Canvas>
    </SceneOverlayProvider>
  );
}
