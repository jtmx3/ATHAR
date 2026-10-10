"use client";

import { CanvasTexture, SRGBColorSpace } from "three";

let blobTexture: CanvasTexture | null = null;

/** One tiny shared radial texture (64px) reused by every grounding disc. */
function getBlobTexture() {
  if (blobTexture) return blobTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.45, "rgba(255,255,255,.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  blobTexture = new CanvasTexture(canvas);
  blobTexture.colorSpace = SRGBColorSpace;
  return blobTexture;
}

/** Flat, unlit disc on the ground: contact shadow (dark) or a warm light pool (light). */
export function GroundBlob({ radius, opacity, color = "#3b241b", height = 0.02 }: {
  radius: number; opacity: number; color?: string; height?: number;
}) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, height, 0]} renderOrder={1}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial map={getBlobTexture()} color={color} transparent opacity={opacity} depthWrite={false} toneMapped={false}
        polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} />
    </mesh>
  );
}
