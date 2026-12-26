"use client";

import { ChevronDownIcon, ChevronUpIcon, MapIcon } from "lucide-react";
import { useMemo, useState } from "react";
import type { Journey3DConnection, Journey3DStop } from "@/lib/journey/spatial/journey-3d-view-model";
import { getVRPanorama } from "@/lib/journey/three/petra-vr-panoramas";
import { useLocale } from "@/lib/i18n/locale-context";
import { getLocalizedPoiName, t } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";

const pad = (order: number) => String(order).padStart(2, "0");

export function VRMinimap({
  stops,
  connections,
  activePoiId,
  headingDeg,
  onJumpToStop,
}: {
  stops: Journey3DStop[];
  connections: Journey3DConnection[];
  activePoiId: POIId;
  headingDeg: number;
  onJumpToStop: (poiId: POIId) => void;
}) {
  const { locale } = useLocale();
  const [collapsed, setCollapsed] = useState(false);

  const bounds = useMemo(() => {
    if (!stops.length) return { minX: -10, maxX: 10, minZ: -10, maxZ: 10, span: 20 };
    let minX = Infinity; let maxX = -Infinity; let minZ = Infinity; let maxZ = -Infinity;
    for (const s of stops) {
      minX = Math.min(minX, s.position[0]);
      maxX = Math.max(maxX, s.position[0]);
      minZ = Math.min(minZ, s.position[2]);
      maxZ = Math.max(maxZ, s.position[2]);
    }
    const padSpan = Math.max(maxX - minX, maxZ - minZ, 12) * 0.24;
    const spanX = Math.max(maxX - minX, 12) + padSpan * 2;
    const spanZ = Math.max(maxZ - minZ, 12) + padSpan * 2;
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const span = Math.max(spanX, spanZ);
    return { minX: cx - span * 0.5, maxX: cx + span * 0.5, minZ: cz - span * 0.5, maxZ: cz + span * 0.5, span };
  }, [stops]);

  const toMap = (x: number, z: number): [number, number] => [
    12 + ((x - bounds.minX) / bounds.span) * 136,
    12 + ((z - bounds.minZ) / bounds.span) * 104,
  ];

  const activeStop = stops.find((s) => s.poiId === activePoiId);
  const activePt = activeStop ? toMap(activeStop.position[0], activeStop.position[2]) : null;
  // Cone points straight up (-Y in SVG) at heading = 0°, rotates clockwise for positive yaw
  const coneAngle = headingDeg;

  return (
    <aside className={`vr-minimap${collapsed ? " is-collapsed" : ""}`} aria-label={t(locale, "minimapTitle")}>
      <button
        type="button"
        className="vr-minimap-head"
        onClick={(e) => { e.stopPropagation(); setCollapsed((v) => !v); }}
        aria-expanded={!collapsed}
        aria-label={t(locale, "minimapToggle")}
      >
        <MapIcon aria-hidden="true" />
        <span>{t(locale, "minimapTitle")}</span>
        {collapsed ? <ChevronDownIcon aria-hidden="true" /> : <ChevronUpIcon aria-hidden="true" />}
      </button>

      {!collapsed ? (
        <svg viewBox="0 0 160 128" className="vr-minimap-svg" role="img" aria-label={t(locale, "minimapTitle")}>
          <defs>
            <radialGradient id="vr-cone-grad" cx="50%" cy="100%" r="100%">
              <stop offset="0%" stopColor="#f8cf86" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#f8cf86" stopOpacity="0" />
            </radialGradient>
            <pattern id="vr-map-grid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255,244,224,0.08)" strokeWidth="0.7" />
            </pattern>
          </defs>

          <rect x="0" y="0" width="160" height="128" fill="rgba(24,18,15,0.4)" />
          <rect x="0" y="0" width="160" height="128" fill="url(#vr-map-grid)" />

          {/* Route legs */}
          {connections.map((conn) => {
            if (conn.points.length < 2) return null;
            const d = conn.points
              .map(([x, , z], idx) => {
                const [mx, my] = toMap(x, z);
                return `${idx === 0 ? "M" : "L"} ${mx.toFixed(1)} ${my.toFixed(1)}`;
              })
              .join(" ");
            return (
              <path
                key={conn.legOrder}
                d={d}
                fill="none"
                stroke="#d99a6c"
                strokeOpacity="0.72"
                strokeWidth="2"
                strokeDasharray={conn.kind === "visual-connection" ? "3 2.5" : undefined}
              />
            );
          })}

          {/* Rotating live radar view cone centered on active stop */}
          {activePt ? (
            <g transform={`translate(${activePt[0].toFixed(1)}, ${activePt[1].toFixed(1)}) rotate(${coneAngle.toFixed(1)})`}>
              <path d="M 0 0 L -14 -28 A 31 31 0 0 1 14 -28 Z" fill="url(#vr-cone-grad)" />
              <line x1="0" y1="0" x2="0" y2="-22" stroke="#ffe1a3" strokeOpacity="0.7" strokeWidth="1" />
            </g>
          ) : null}

          {/* Interactive stop dots */}
          {stops.map((stop) => {
            const [mx, my] = toMap(stop.position[0], stop.position[2]);
            const isActive = stop.poiId === activePoiId;
            const hasVr = Boolean(getVRPanorama(stop.poiId));
            const label = getLocalizedPoiName(locale, stop.poiId, stop.label);
            return (
              <g
                key={stop.poiId}
                transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)})`}
                className={`vr-minimap-node${isActive ? " is-active" : ""}${hasVr ? " has-vr" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (hasVr) onJumpToStop(stop.poiId);
                }}
              >
                <title>{`${pad(stop.order)} ${label}${hasVr ? "" : ` (${t(locale, "minimapNoVr")})`}`}</title>
                {isActive ? <circle r="10" fill="rgba(255, 224, 158, 0.25)" className="vr-minimap-pulse" /> : null}
                <circle
                  r={isActive ? 7.5 : 5.5}
                  fill={isActive ? "#ffe0a3" : hasVr ? "#9e5e4d" : "#4a3e38"}
                  stroke={isActive ? "#231a15" : "#fff2d8"}
                  strokeWidth={isActive ? 1.5 : 1}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="6.5"
                  fontWeight="700"
                  fill={isActive ? "#231a15" : "#fff8ec"}
                  pointerEvents="none"
                >
                  {stop.order}
                </text>
              </g>
            );
          })}
        </svg>
      ) : null}
    </aside>
  );
}
