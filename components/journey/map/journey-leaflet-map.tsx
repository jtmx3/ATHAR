"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { getGoogleMapsPlaceUrl } from "@/lib/journey/three/petra-vr-panoramas";
import type {
  JourneyMapModel,
  JourneyMapViewport,
} from "@/lib/journey/spatial/journey-map-model";
import type { POIId } from "@/lib/journey/types";

export type MapStopDetail = {
  name: string;
  timeLabel: string;
  durationLabel: string;
  ticketLabel?: string;
};

const SINGLE_STOP_ZOOM = 17;
const MAX_FIT_ZOOM = 17;

function markerIcon(order: number, selected: boolean) {
  return L.divIcon({
    className: "athar-marker-wrapper",
    html: `<span class="athar-marker${selected ? " is-selected" : ""}">${order}</span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
}

function FitViewport({ viewport }: { viewport: JourneyMapViewport }) {
  const map = useMap();
  useEffect(() => {
    if (viewport.kind === "bounds") {
      const { south, west, north, east } = viewport.bounds;
      map.fitBounds(
        [
          [south, west],
          [north, east],
        ],
        { padding: [36, 36], maxZoom: MAX_FIT_ZOOM },
      );
    } else if (viewport.kind === "single") {
      map.setView([viewport.center.latitude, viewport.center.longitude], SINGLE_STOP_ZOOM);
    }
  }, [map, viewport]);
  return null;
}

function FocusSelected({
  model,
  selectedPoiId,
  markerRefs,
}: {
  model: JourneyMapModel;
  selectedPoiId: POIId | null;
  markerRefs: React.RefObject<Map<POIId, L.Marker>>;
}) {
  const map = useMap();
  useEffect(() => {
    if (!selectedPoiId) return;
    const marker = model.markers.find((m) => m.poiId === selectedPoiId);
    if (!marker) return;
    map.panTo([marker.position.latitude, marker.position.longitude]);
    markerRefs.current.get(selectedPoiId)?.openPopup();
  }, [map, model, selectedPoiId, markerRefs]);
  return null;
}

export default function JourneyLeafletMap({
  model,
  details,
  selectedPoiId,
  onSelectStop,
}: {
  model: JourneyMapModel;
  details: Record<POIId, MapStopDetail>;
  selectedPoiId: POIId | null;
  onSelectStop: (poiId: POIId) => void;
}) {
  const markerRefs = useRef(new Map<POIId, L.Marker>());
  const initialCenter = useMemo<[number, number]>(() => {
    const first = model.markers[0].position;
    return [first.latitude, first.longitude];
  }, [model]);

  return (
    <MapContainer
      center={initialCenter}
      zoom={SINGLE_STOP_ZOOM}
      scrollWheelZoom={false}
      className="size-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {model.connections.map((connection) => (
        <Polyline
          key={`leg-${connection.legOrder}`}
          positions={connection.path.map((p) => [p.latitude, p.longitude] as [number, number])}
          pathOptions={
            connection.kind === "visual-connection"
              ? { className: "athar-connection-visual", weight: 2, dashArray: "4 8", interactive: false }
              : { className: "athar-connection-path", weight: 4, interactive: false }
          }
        />
      ))}
      {model.markers.map((marker) => {
        const detail = details[marker.poiId];
        const name = detail?.name ?? marker.name ?? `Stop ${marker.order}`;
        return (
          <Marker
            key={marker.poiId}
            position={[marker.position.latitude, marker.position.longitude]}
            icon={markerIcon(marker.order, marker.poiId === selectedPoiId)}
            title={`Stop ${marker.order}: ${name}`}
            alt={`Stop ${marker.order}: ${name}`}
            zIndexOffset={marker.poiId === selectedPoiId ? 1000 : 0}
            ref={(instance) => {
              if (instance) markerRefs.current.set(marker.poiId, instance);
              else markerRefs.current.delete(marker.poiId);
            }}
            eventHandlers={{ click: () => onSelectStop(marker.poiId) }}
          >
            <Popup>
              <div className="athar-popup flex flex-col gap-1 font-sans">
                <p className="text-xs font-medium uppercase tracking-wide text-primary">
                  Stop {marker.order}
                </p>
                <p className="font-heading text-base font-semibold text-foreground">{name}</p>
                {detail ? (
                  <p className="text-sm text-muted-foreground">
                    {detail.timeLabel} · {detail.durationLabel}
                  </p>
                ) : null}
                {detail?.ticketLabel ? (
                  <p className="text-xs font-medium text-primary">
                    {detail.ticketLabel}
                  </p>
                ) : null}
                {marker.confidence !== "verified" ? (
                  <p className="text-xs text-muted-foreground">Approximate position</p>
                ) : null}
                {getGoogleMapsPlaceUrl(marker.poiId) ? (
                  <a
                    href={getGoogleMapsPlaceUrl(marker.poiId)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary underline underline-offset-2"
                  >
                    Open in Google Maps ↗
                  </a>
                ) : null}
              </div>
            </Popup>
          </Marker>
        );
      })}
      <FitViewport viewport={model.viewport} />
      <FocusSelected model={model} selectedPoiId={selectedPoiId} markerRefs={markerRefs} />
    </MapContainer>
  );
}
