"use client";

import { JourneyEntryAccess } from "../result/journey-entry-access";
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { InfoIcon, MapIcon } from "lucide-react";
import {
  APPROXIMATE_POSITIONS_LABEL,
  type JourneyMapModel,
} from "@/lib/journey/spatial/journey-map-model";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";
import type { MapStopDetail } from "./journey-leaflet-map";

function MapMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted/60 p-6 text-center text-sm text-muted-foreground">
      <MapIcon aria-hidden="true" className="size-6" />
      {children}
    </div>
  );
}

const JourneyLeafletMap = dynamic(() => import("./journey-leaflet-map"), {
  ssr: false,
  loading: () => (
    <MapMessage>
      <p role="status">…</p>
    </MapMessage>
  ),
});

class MapErrorBoundary extends Component<{ children: ReactNode; fallbackText: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <MapMessage>
          <p>{this.props.fallbackText}</p>
        </MapMessage>
      );
    }
    return this.props.children;
  }
}

function Legend({ model }: { model: JourneyMapModel }) {
  const { locale } = useLocale();
  const hasSourcedPath = model.connections.some((c) => c.kind === "sourced-path");
  const allPathsVerified = model.connections.every(
    (c) => c.kind !== "sourced-path" || c.confidence === "verified",
  );
  return (
    <ul className="flex flex-col gap-1.5 text-xs text-muted-foreground">
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="athar-marker athar-marker-legend">
          1
        </span>
        {t(locale, "jrMapLegendOrder")}
      </li>
      {model.disclosure.hasVisualConnections ? (
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5 shrink-0 border-t-2 border-dashed border-foreground/50" />
          {t(locale, "jrMapLegendVisual")}
        </li>
      ) : null}
      {hasSourcedPath ? (
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="w-5 shrink-0 border-t-4 border-primary" />
          {t(locale, allPathsVerified ? "jrMapLegendVerified" : "jrMapLegendUnverified")}
        </li>
      ) : null}
    </ul>
  );
}

export function JourneyMapPanel({
  model,
  details,
  selectedPoiId,
  onSelectStop,
}: {
  model: JourneyMapModel | null;
  details: Record<POIId, MapStopDetail>;
  selectedPoiId: POIId | null;
  onSelectStop: (poiId: POIId) => void;
}) {
  const { locale } = useLocale();
  const hasMarkers = model !== null && model.markers.length > 0;

  return (
    <section aria-labelledby="journey-map-heading" className="flex flex-col gap-3">
      <h3 id="journey-map-heading" className="font-heading text-2xl font-semibold">
        {t(locale, "jrJourneyMapHeading")}
      </h3>
      <JourneyEntryAccess entry={model?.entry} />
      {model?.entry?.point?.coordinates.value === null ? <p className="text-xs text-muted-foreground">{t(locale, "jrMapEntryNotDrawn")}</p> : null}
      <div className="isolate h-72 overflow-hidden rounded-md border border-border bg-muted sm:h-96 lg:h-[28rem]">
        {!hasMarkers ? (
          <MapMessage>
            <p>{t(locale, "jrMapUnavailable")}</p>
          </MapMessage>
        ) : (
          <MapErrorBoundary fallbackText={t(locale, "jrMapError")}>
            <JourneyLeafletMap
              model={model}
              details={details}
              selectedPoiId={selectedPoiId}
              onSelectStop={onSelectStop}
            />
          </MapErrorBoundary>
        )}
      </div>
      {hasMarkers ? (
        <div className="flex flex-col gap-2">
          {model.disclosure.approximatePositions ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-foreground/80">
              <InfoIcon aria-hidden="true" className="size-3.5 shrink-0" />
              {APPROXIMATE_POSITIONS_LABEL}
            </p>
          ) : null}
          <Legend model={model} />
          {model.disclosure.unplacedStopOrders.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {`(${model.disclosure.unplacedStopOrders.join(", ")})`}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
