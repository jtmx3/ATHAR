"use client";

import { Line } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useMemo } from "react";

import { PROTOTYPE_JOURNEY_LAYOUT, type Journey3DConnection, type Journey3DViewModel, type LocalPosition3D } from "@/lib/journey/spatial/journey-3d-view-model";
import type { POIId } from "@/lib/journey/types";
import { getJourneyLandmarkAssets, getLandmarkAsset } from "@/lib/journey/three/petra-landmark-assets";
import { SceneHtml, SceneOverlayProvider } from "./scene-html";
import { PetraLandmark, type LandmarkLoadStatus } from "./landmarks/petra-landmark";
import { GroundBlob } from "./scene-grounding";
import { journeyVisualRadius, overviewShot, stopShot, type CameraShot, type CinematicStop, type PlaybackState } from "@/lib/journey/three/cinematic-playback";
import { CinematicJourneyController } from "./cinematic/cinematic-journey-controller";

const HAZE = "#dcb894";
const pad = (order: number) => String(order).padStart(2, "0");

/** Conceptual Petra atmosphere: warm low sun, hemisphere fill, haze and far rose-rock ridges. */
function PetraEnvironment({ extentRadius, center }: { extentRadius: number; center: LocalPosition3D }) {
  const size = Math.max(60, extentRadius * 9);
  const ridges = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const angle = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9; // a crescent of ridges to the north
    const distance = extentRadius * (2.1 + (i % 3) * 0.35);
    const height = extentRadius * (0.32 + ((i * 7) % 5) * 0.07);
    return { key: i, height, radius: extentRadius * (0.55 + ((i * 3) % 4) * 0.12),
      position: [center[0] + Math.cos(angle) * distance, height / 2 - 0.2, center[2] + Math.sin(angle) * distance] as const,
      color: i % 2 ? "#b77b62" : "#a86a55" };
  }), [center, extentRadius]);
  return (
    <>
      <fog attach="fog" args={[HAZE, extentRadius * 3.2, extentRadius * 10]} />
      <hemisphereLight args={["#fff0d6", "#7a4a3a", 0.95]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-14, 15, 10]} intensity={2.6} color="#ffd8a6" />
      <directionalLight position={[12, 6, -10]} intensity={0.45} color="#e9b7a1" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[center[0], 0, center[2]]}>
        <planeGeometry args={[size, size, 1, 1]} />
        <meshStandardMaterial color="#b88a6e" roughness={1} />
      </mesh>
      {/* Warm sand pool under the journey for depth separation from the hazy surroundings. */}
      <group position={[center[0], 0, center[2]]}><GroundBlob radius={extentRadius * 1.5} opacity={0.32} color="#f2d4ac" height={0.03} /></group>
      {ridges.map((ridge) => (
        <mesh key={ridge.key} position={ridge.position} scale={[1, 1, 0.55]}>
          <coneGeometry args={[ridge.radius, ridge.height, 5, 1]} />
          <meshStandardMaterial color={ridge.color} roughness={1} flatShading />
        </mesh>
      ))}
    </>
  );
}

const lift = (points: LocalPosition3D[]) => points.map(([x, y, z]) => [x, y + 0.06, z] as [number, number, number]);
const near = (a: LocalPosition3D | undefined, b: LocalPosition3D) => Boolean(a) && Math.hypot(a![0] - b[0], a![2] - b[2]) < 0.05;

/** Sandstone/rose route spine with direction cues. Geometry is the view model's, unchanged. */
function JourneyRoute({ connection, emphasized }: { connection: Journey3DConnection; emphasized: boolean }) {
  const points = useMemo(() => lift(connection.points), [connection.points]);
  const cue = useMemo(() => {
    if (points.length < 2) return null;
    const i = Math.max(0, Math.floor((points.length - 1) / 2));
    const [a, b] = [points[i], points[i + 1]];
    const t = points.length === 2 ? 0.55 : 0.5;
    return { position: [a[0] + (b[0] - a[0]) * t, 0.12, a[2] + (b[2] - a[2]) * t] as const, yaw: Math.atan2(b[0] - a[0], b[2] - a[2]) };
  }, [points]);
  if (points.length < 2) return null;
  // Visual connections stay dashed: they are schematic order, never verified walking geometry.
  const visual = connection.kind === "visual-connection";
  return (
    <group>
      <Line points={points} color="#5e3a2c" lineWidth={10} transparent opacity={0.16} depthWrite={false} />
      <Line points={points} color={emphasized ? "#f6e2c0" : visual ? "#8e5543" : "#a35f4a"} lineWidth={emphasized ? 4.5 : visual ? 3 : 3.6}
        dashed={visual} dashSize={0.5} gapSize={0.32} />
      {cue ? (
        <group position={cue.position} rotation={[0, cue.yaw, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.22, 0.5, 3]} />
            <meshStandardMaterial color={emphasized ? "#f6e2c0" : "#8a4b38"} roughness={0.8} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

function StopLabel({ order, label, selected, onSelect, height, fallback }: {
  order: number; label: string; selected: boolean; onSelect: () => void; height: number; fallback: boolean;
}) {
  return (
    <SceneHtml position={[0, height, 0]} zIndexRange={[20, 0]}>
      <button type="button" onClick={onSelect} aria-pressed={selected}
        aria-label={`Stop ${order}: ${label}${fallback ? ", journey marker" : ", real landmark model"}${selected ? ", selected" : ""}`}
        className={`a3d-marker${selected ? " is-selected" : ""}`}>
        <span aria-hidden="true">{pad(order)}</span>
      </button>
    </SceneHtml>
  );
}

/** Honest fallback: an abstract sandstone plinth, never a fake monument. */
function FallbackPlinth({ selected }: { selected: boolean }) {
  return (
    <group scale={selected ? 1.12 : 1}>
      <GroundBlob radius={1.35} opacity={0.4} />
      <mesh position={[0, 0.16, 0]}><boxGeometry args={[1.5, 0.32, 1.5]} /><meshStandardMaterial color="#9c6d55" roughness={1} /></mesh>
      <mesh position={[0, 0.72, 0]}><boxGeometry args={[1.05, 0.8, 1.05]} /><meshStandardMaterial color="#c99f7b" roughness={0.95} /></mesh>
      <mesh position={[0, 1.18, 0]}><boxGeometry args={[1.2, 0.12, 1.2]} /><meshStandardMaterial color="#e2c6a1" roughness={0.9} /></mesh>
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
          <ringGeometry args={[landmark ? 0.5 : 1.2, landmark ? 0.62 : 1.36, 48]} />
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
        height={landmark ? compact.labelHeight : 1.95} />
    </group>
  );
}

/** A stop whose detailed model failed is framed like any marker stop, not at the missing model. */
function markerShot(position: LocalPosition3D): CameraShot {
  const target: LocalPosition3D = [position[0], position[1] + 0.9, position[2]];
  return { target, position: [target[0] + 4, target[1] + 5, target[2] + 6] };
}

function SceneCameraController({ model, selectedPoiId, playback, sequence, resetVersion, onAdvance, onReady, failed }: {
  model: Journey3DViewModel; selectedPoiId: POIId | null; playback: PlaybackState;
  sequence: CinematicStop[]; resetVersion: number; onAdvance: () => void; onReady: () => void; failed: (poiId: POIId) => boolean;
}) {
  const aspect = useThree(({ size }) => size.width / Math.max(1, size.height));
  const overview = useMemo(() => overviewShot(model, aspect), [model, aspect]);
  const selected = model.stops.find(stop => stop.poiId === selectedPoiId);
  const selectedFailed = Boolean(selected && failed(selected.poiId));
  const manual = useMemo(() => !selected ? overview : selectedFailed ? markerShot(selected.position) : stopShot(selected, false), [selected, selectedFailed, overview]);
  const current = sequence[playback.index];
  const currentFailed = Boolean(current && failed(current.stop.poiId));
  const cinematicShot = useMemo(() => current && currentFailed ? markerShot(current.stop.position) : current?.shot, [current, currentFailed]);
  const shot = playback.phase === "overview" ? overview : cinematicShot ?? overview;
  return <CinematicJourneyController state={playback} shot={shot} manualShot={manual}
    resetVersion={resetVersion} radius={journeyVisualRadius(model)} onAdvance={onAdvance} onReady={onReady} />;
}

export default function JourneyThreeScene({ model, selectedPoiId, focusedPoiId, onSelectStop, playback, sequence, resetVersion, onAdvance, onReady, landmarkStatus, onLandmarkStatus }: {
  model: Journey3DViewModel;
  selectedPoiId: POIId | null;
  /** The stop currently presented (playback stop or selection); drives emphasis only. */
  focusedPoiId: POIId | null;
  onSelectStop: (poiId: POIId) => void;
  playback: PlaybackState;
  sequence: CinematicStop[];
  resetVersion: number;
  onAdvance: () => void;
  onReady: () => void;
  landmarkStatus: Partial<Record<POIId, LandmarkLoadStatus>>;
  onLandmarkStatus: (poiId: POIId, status: LandmarkLoadStatus) => void;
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
      camera={{ fov: 48, near: 0.1, far: Math.max(500, visualRadius * 10), position: [12, 12, 16] }}
      dpr={[1, 1.5]}
      frameloop="demand"
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      fallback={<p className="a3d-webgl-fallback">WebGL is unavailable. Use the journey timeline or map instead.</p>}
    >
      <PetraEnvironment extentRadius={visualRadius} center={model.framing.center} />
      {model.connections.map((connection) => (
        <JourneyRoute key={connection.legOrder} connection={connection}
          emphasized={Boolean(focused) && near(connection.points.at(-1), focused!.position)} />
      ))}
      {landmarks.map(({ asset, position }) => (
        <group key={asset.poiId} position={position}>
          {focused?.poiId === asset.poiId && landmarkStatus[asset.poiId] === "ready" ? (
            // Selected-landmark emphasis: a warm light pool beneath the real model.
            <group position={asset.alignment.position}><GroundBlob radius={Math.max(...asset.alignment.scale) * 0.95} opacity={0.5} color="#fff0cc" height={0.01} /></group>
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
        failed={(poiId) => landmarkStatus[poiId] === "failed"} />
    </Canvas>
    </SceneOverlayProvider>
  );
}
