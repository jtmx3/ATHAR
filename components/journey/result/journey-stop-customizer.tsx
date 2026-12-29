"use client";

import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";
import { petraPOIs } from "@/lib/journey/petra-data";
import type { JourneyStop } from "@/lib/journey/engine/types";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  formatLocalizedHours,
  formatLocalizedMinutes,
  getLocalizedPoiName,
  t,
} from "@/lib/i18n/translations";
import type { POIId } from "@/lib/journey/types";

const pad = (n: number) => String(n).padStart(2, "0");

export function JourneyStopCustomizer({
  stops,
  isCustomized,
  totalJourneyMinutes,
  availableMinutes,
  exceedsAvailableTime,
  onSwapStop,
  onRemoveStop,
  onAddStop,
  onMoveStop,
  onResetRoute,
}: {
  stops: JourneyStop[];
  isCustomized: boolean;
  totalJourneyMinutes: number;
  availableMinutes: number;
  exceedsAvailableTime: boolean;
  onSwapStop: (index: number, newPoiId: POIId) => void;
  onRemoveStop: (index: number) => void;
  onAddStop: (poiId: POIId) => void;
  onMoveStop: (index: number, direction: -1 | 1) => void;
  onResetRoute: () => void;
}) {
  const { locale } = useLocale();
  const includedIds = new Set(stops.map((s) => s.poiId));
  const remainingPois = petraPOIs.filter((poi) => !includedIds.has(poi.id));
  const overMinutes = Math.max(0, totalJourneyMinutes - availableMinutes);

  return (
    <div className="jr-customizer" role="region" aria-label={t(locale, "jrCustomizerTitle")}>
      <div className="jr-customizer-head">
        <div>
          <h3>{t(locale, "jrCustomizerTitle")}</h3>
          <p>{t(locale, "jrCustomizerDesc")}</p>
        </div>
        <div className="jr-customizer-meta">
          <span className="jr-customizer-total">
            <small>{t(locale, "jrCustomPlannedTotal")}</small>
            <strong>{formatLocalizedHours(locale, totalJourneyMinutes)}</strong>
          </span>
          {isCustomized ? (
            <button type="button" className="jr-action" onClick={onResetRoute}>
              <RotateCcwIcon aria-hidden="true" />
              {t(locale, "jrResetRoute")}
            </button>
          ) : null}
        </div>
      </div>

      {exceedsAvailableTime ? (
        <p className="jr-customizer-warn" role="status">
          <AlertTriangleIcon aria-hidden="true" />
          <span>
            {t(locale, "jrExceedsTimeNotice")}{" "}
            <strong>{formatLocalizedMinutes(locale, overMinutes)}</strong>.
          </span>
        </p>
      ) : null}

      <ol className="jr-customizer-list">
        {stops.map((stop, index) => {
          const currentName = getLocalizedPoiName(locale, stop.poiId, stop.poiId);
          return (
            <li key={`${stop.poiId}-${index}`} className="jr-customizer-row">
              <span className="jr-customizer-num" aria-hidden="true">
                {pad(stop.order)}
              </span>
              <div className="jr-customizer-select-wrap">
                <label className="sr-only" htmlFor={`jr-swap-${index}`}>
                  {t(locale, "jrSwapLandmark")} {pad(stop.order)}
                </label>
                <select
                  id={`jr-swap-${index}`}
                  className="jr-customizer-select"
                  value={stop.poiId}
                  onChange={(e) => onSwapStop(index, e.target.value as POIId)}
                >
                  <option value={stop.poiId}>{currentName}</option>
                  {remainingPois.map((poi) => (
                    <option key={poi.id} value={poi.id}>
                      {getLocalizedPoiName(locale, poi.id, poi.name)}
                    </option>
                  ))}
                </select>
                <small className="jr-customizer-time" dir="ltr">
                  {stop.visitStartTime.time}–{stop.departureTime.time}
                </small>
              </div>
              <div className="jr-customizer-btns">
                <button
                  type="button"
                  className="jr-icon-btn"
                  disabled={index === 0}
                  onClick={() => onMoveStop(index, -1)}
                  aria-label={`${t(locale, "jrMoveEarlier")}: ${currentName}`}
                  title={t(locale, "jrMoveEarlier")}
                >
                  <ArrowUpIcon aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="jr-icon-btn"
                  disabled={index === stops.length - 1}
                  onClick={() => onMoveStop(index, 1)}
                  aria-label={`${t(locale, "jrMoveLater")}: ${currentName}`}
                  title={t(locale, "jrMoveLater")}
                >
                  <ArrowDownIcon aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="jr-icon-btn is-danger"
                  disabled={stops.length <= 1}
                  onClick={() => onRemoveStop(index)}
                  aria-label={`${t(locale, "jrRemoveStop")}: ${currentName}`}
                  title={stops.length <= 1 ? t(locale, "jrKeepOneStopHint") : t(locale, "jrRemoveStop")}
                >
                  <Trash2Icon aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="jr-customizer-add">
        <p className="jr-customizer-add-label">{t(locale, "jrAddLandmarkHeading")}</p>
        {remainingPois.length === 0 ? (
          <p className="jr-customizer-empty">{t(locale, "jrAllStopsAdded")}</p>
        ) : (
          <div className="jr-customizer-chips">
            {remainingPois.map((poi) => (
              <button
                key={poi.id}
                type="button"
                className="jr-add-chip"
                onClick={() => onAddStop(poi.id)}
              >
                <PlusIcon aria-hidden="true" />
                <span>{getLocalizedPoiName(locale, poi.id, poi.name)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
