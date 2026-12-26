"use client";

import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { Box3, Color, IcosahedronGeometry, Vector3 } from "three";
import type { LandmarkAsset } from "@/lib/journey/three/petra-landmark-assets";
import { GroundBlob } from "../scene-grounding";

/** Presentation status reported to the 3D experience; never affects journey data. */
export type LandmarkLoadStatus = "loading" | "ready" | "failed";
type StatusHandler = (poiId: LandmarkAsset["poiId"], status: LandmarkLoadStatus) => void;

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
function resolveAssetUrl(path: string) {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}

class LandmarkErrorBoundary extends Component<{ children: ReactNode; onFailed: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailed(); }
  // A failed detailed model renders nothing here; the stop falls back to its honest plinth marker.
  render() { return this.state.failed ? null : this.props.children; }
}

/** Deterministic organic rock geometry reused for small natural perimeter scree stones. */
function buildScreeGeometry(): IcosahedronGeometry {
  const geo = new IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.9 - x * 1.7) * 0.18 + Math.sin(x * 6.2 - y * 5.1) * 0.06;
    const disp = 0.86 + n;
    pos.setXYZ(i, x * disp * 1.25, y * disp * 0.52, z * disp);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Natural desert terrain grounding: soft contact shadow + subtle outer perimeter sandstone scree. */
function NaturalGrounding({ radius, seed }: { radius: number; seed: number }) {
  const rockGeo = useMemo(() => buildScreeGeometry(), []);
  useEffect(() => () => {
    rockGeo.dispose();
  }, [rockGeo]);

  const stones = useMemo(() => {
    const tones = ["#b38063", "#a36d54", "#c29274", "#96604b"];
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + ((seed * 0.7 + i * 1.37) % 0.65);
      const dist = radius * (0.94 + ((i * 3 + seed) % 5) * 0.045);
      const s = 0.11 + ((i * 7 + seed) % 4) * 0.04;
      return {
        key: i,
        position: [Math.cos(a) * dist, s * 0.14, Math.sin(a) * dist] as const,
        rotation: [0, a + i * 0.8, 0] as const,
        scale: [s * (1 + (i % 3) * 0.25), s * 0.62, s * (0.9 + (i % 2) * 0.3)] as const,
        color: new Color(tones[(i + seed) % tones.length]),
      };
    });
  }, [radius, seed]);

  return (
    <group>
      <GroundBlob radius={radius * 1.18} opacity={0.44} height={0.008} />
      {stones.map((st) => (
        <mesh key={st.key} geometry={rockGeo} position={st.position} rotation={st.rotation} scale={st.scale}>
          <meshStandardMaterial color={st.color} roughness={0.95} metalness={0} />
        </mesh>
      ))}
    </group>
  );
}

function LoadedLandmark({ asset, onReady }: { asset: LandmarkAsset; onReady: () => void }) {
  // Meshopt is bundled by Drei/three-stdlib. Disable Draco's external decoder.
  // No preload: this hook runs only in an opened 3D view containing this stop.
  const assetUrl = resolveAssetUrl(asset.assetPath);
  const { scene } = useGLTF(assetUrl, false, true);
  const invalidate = useThree((s) => s.invalidate);
  const normalization = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const dimension = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(dimension) || dimension <= 0) throw new Error("Empty landmark bounds");
    return { scale: 1 / dimension, offset: [-center.x, -bounds.min.y, -center.z] as [number, number, number] };
  }, [scene]);

  useEffect(() => {
    onReady();
    invalidate();
    const frame = window.requestAnimationFrame(() => invalidate());
    return () => window.cancelAnimationFrame(frame);
  }, [invalidate, onReady]);

  const maxScale = Math.max(...asset.alignment.scale);
  const seed = useMemo(() => asset.poiId.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0), [asset.poiId]);

  return (
    <group position={asset.alignment.position}>
      {/* Natural desert grounding with soft contact shadow and outer perimeter scree */}
      <NaturalGrounding radius={maxScale * 0.56} seed={seed} />
      <group position={[0, 0.015, 0]} rotation={asset.alignment.rotation} scale={asset.alignment.scale}>
        <group scale={normalization.scale}>
          <group position={normalization.offset}>
            {/* Reuse the cached scene and its embedded materials; do not clone or dispose shared resources. */}
            <primitive object={scene} dispose={null} />
          </group>
        </group>
      </group>
    </group>
  );
}

function LoadingReporter({ asset, onLoading }: { asset: LandmarkAsset; onLoading: () => void }) {
  useEffect(onLoading, [onLoading]);
  const radius = Math.max(...asset.alignment.scale) * 0.42;
  return (
    <group position={asset.alignment.position}>
      <GroundBlob radius={radius * 1.15} opacity={0.22} color="#6b4434" height={0.02} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[radius * 0.78, radius * 0.88, 36]} />
        <meshBasicMaterial color="#e8cfa8" transparent opacity={0.65} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function PetraLandmark({ asset, onStatus }: { asset: LandmarkAsset; onStatus?: StatusHandler }) {
  const report = useMemo(() => ({
    loading: () => onStatus?.(asset.poiId, "loading"),
    ready: () => onStatus?.(asset.poiId, "ready"),
    failed: () => onStatus?.(asset.poiId, "failed"),
  }), [asset.poiId, onStatus]);
  return (
    <LandmarkErrorBoundary key={asset.assetPath} onFailed={report.failed}>
      <Suspense fallback={<LoadingReporter asset={asset} onLoading={report.loading} />}>
        <LoadedLandmark asset={asset} onReady={report.ready} />
      </Suspense>
    </LandmarkErrorBoundary>
  );
}
