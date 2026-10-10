"use client";

import { useGLTF } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { Box3, Vector3 } from "three";
import type { LandmarkAsset } from "@/lib/journey/three/petra-landmark-assets";
import { GroundBlob } from "../scene-grounding";

/** Presentation status reported to the 3D experience; never affects journey data. */
export type LandmarkLoadStatus = "loading" | "ready" | "failed";
type StatusHandler = (poiId: LandmarkAsset["poiId"], status: LandmarkLoadStatus) => void;

class LandmarkErrorBoundary extends Component<{ children: ReactNode; onFailed: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailed(); }
  // A failed detailed model renders nothing here; the stop falls back to its honest plinth marker.
  render() { return this.state.failed ? null : this.props.children; }
}

function LoadedLandmark({ asset, onReady }: { asset: LandmarkAsset; onReady: () => void }) {
  // Meshopt is bundled by Drei/three-stdlib. Disable Draco's external decoder.
  // No preload: this hook runs only in an opened 3D view containing this stop.
  const { scene } = useGLTF(asset.assetPath, false, true);
  const normalization = useMemo(() => {
    const bounds = new Box3().setFromObject(scene);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const dimension = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(dimension) || dimension <= 0) throw new Error("Empty landmark bounds");
    return { scale: 1 / dimension, offset: [-center.x, -bounds.min.y, -center.z] as [number, number, number] };
  }, [scene]);
  useEffect(onReady, [onReady]);

  return (
    <group position={asset.alignment.position}>
      {/* Contact grounding: a soft, static shadow disc instead of real-time shadow maps. */}
      <GroundBlob radius={Math.max(...asset.alignment.scale) * 0.62} opacity={0.42} />
      <group rotation={asset.alignment.rotation} scale={asset.alignment.scale}>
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

function LoadingReporter({ onLoading }: { onLoading: () => void }) {
  useEffect(onLoading, [onLoading]);
  return null;
}

export function PetraLandmark({ asset, onStatus }: { asset: LandmarkAsset; onStatus?: StatusHandler }) {
  const report = useMemo(() => ({
    loading: () => onStatus?.(asset.poiId, "loading"),
    ready: () => onStatus?.(asset.poiId, "ready"),
    failed: () => onStatus?.(asset.poiId, "failed"),
  }), [asset.poiId, onStatus]);
  return (
    <LandmarkErrorBoundary key={asset.assetPath} onFailed={report.failed}>
      <Suspense fallback={<LoadingReporter onLoading={report.loading} />}>
        <LoadedLandmark asset={asset} onReady={report.ready} />
      </Suspense>
    </LandmarkErrorBoundary>
  );
}
