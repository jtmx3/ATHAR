"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Group, Vector3 } from "three";
import { createOverlayStore } from "@/lib/journey/three/overlay-store";
import type { LocalPosition3D } from "@/lib/journey/spatial/journey-3d-view-model";

type Overlay = { container: HTMLDivElement; children: ReactNode };
type Store = ReturnType<typeof createOverlayStore<Overlay>>;
const OverlayContext = createContext<Store | null>(null);

/** Portals belong to the existing DOM root, never a root destroyed inside an R3F commit. */
export function SceneOverlayProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createOverlayStore<Overlay>());
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return <OverlayContext.Provider value={store}>
    {children}
    {Array.from(entries, ([id, entry]) => createPortal(entry.children, entry.container, id))}
  </OverlayContext.Provider>;
}

/** The non-occluding, centered DOM labels used by ATHAR, projected by the active camera. */
export function SceneHtml({ children, position, distanceFactor, zIndexRange }: {
  children: ReactNode;
  position: LocalPosition3D;
  distanceFactor?: number;
  zIndexRange: [number, number];
}) {
  const store = useContext(OverlayContext);
  const group = useRef<Group>(null);
  const { gl, camera, size, invalidate } = useThree();
  const [container] = useState(() => {
    const element = document.createElement("div");
    Object.assign(element.style, { position: "absolute", top: "0", left: "0", visibility: "hidden", transformOrigin: "0 0" });
    return element;
  });
  const elementRef = useRef<HTMLDivElement | null>(null);
  const vectorsRef = useRef({ world: new Vector3(), projected: new Vector3(), direction: new Vector3(), camera: new Vector3(), offset: new Vector3() });
  if (!store) throw new Error("SceneHtml requires SceneOverlayProvider");

  useEffect(() => {
    const parent = gl.domElement.parentElement;
    if (!parent || !group.current) return;
    elementRef.current = container;
    parent.appendChild(container);
    const remove = store.mount(group.current.uuid, { container, children });
    invalidate();
    return () => {
      remove();
      elementRef.current = null;
      container.remove();
    };
  }, [children, container, gl, invalidate, store]);

  useFrame(() => {
    const container = elementRef.current;
    const vectors = vectorsRef.current;
    if (!group.current || !container) return;
    group.current.updateWorldMatrix(true, false);
    vectors.world.setFromMatrixPosition(group.current.matrixWorld);
    camera.getWorldPosition(vectors.camera);
    camera.getWorldDirection(vectors.direction);
    const distance = vectors.camera.distanceTo(vectors.world);
    vectors.projected.copy(vectors.world).project(camera);
    const behind = vectors.offset.copy(vectors.world).sub(vectors.camera).dot(vectors.direction) < 0;
    container.style.visibility = behind ? "hidden" : "visible";
    const scale = distanceFactor && "fov" in camera
      ? distanceFactor / (2 * Math.tan(Number(camera.fov) * Math.PI / 360) * distance)
      : 1;
    const x = (vectors.projected.x * 0.5 + 0.5) * size.width;
    const y = (-vectors.projected.y * 0.5 + 0.5) * size.height;
    container.style.transform = `translate(${x}px,${y}px) scale(${scale}) translate(-50%,-50%)`;
    const depth = (distance - camera.near) / (camera.far - camera.near);
    container.style.zIndex = String(Math.round(zIndexRange[0] + (zIndexRange[1] - zIndexRange[0]) * depth));
  });
  return <group ref={group} position={position} />;
}
