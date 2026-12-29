"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookmarkCheckIcon,
  BookmarkIcon,
  CheckIcon,
  Link2Icon,
  PrinterIcon,
  Trash2Icon,
} from "lucide-react";
import {
  deleteSavedJourney,
  loadSavedJourneys,
  saveJourneySnapshot,
  type SavedJourneyRecord,
} from "@/lib/hospitality/journey-extras-storage";
import { PETRA_HOTELS, PETRA_RESTAURANTS } from "@/lib/hospitality/petra-hospitality";
import { useLocale } from "@/lib/i18n/locale-context";
import { formatLocalizedHours, formatLocalizedVisitDate, t } from "@/lib/i18n/translations";

export function JourneyUtilityBar({
  signature,
  visitDate,
  stopCount,
  plannedMinutes,
  hotelId,
  restaurantId,
  eventCount,
  isCustomized,
}: {
  signature: string;
  visitDate: string;
  stopCount: number;
  plannedMinutes: number;
  hotelId: string | null;
  restaurantId: string | null;
  eventCount: number;
  isCustomized: boolean;
}) {
  const { locale } = useLocale();
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedList, setSavedList] = useState<SavedJourneyRecord[]>([]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setSavedList(loadSavedJourneys()));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSave = () => {
    const href = window.location.pathname + window.location.search;
    const id = `${signature}|${isCustomized ? "custom" : "rec"}|${stopCount}`;
    const next = saveJourneySnapshot({
      id,
      savedAt: new Date().toISOString(),
      href,
      visitDate,
      stopCount,
      plannedMinutes,
      hotelId,
      restaurantId,
      eventCount,
      isCustomized,
    });
    setSavedList(next);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleDelete = (id: string) => {
    setSavedList(deleteSavedJourney(id));
  };

  return (
    <div className="jr-utility-wrap" role="region" aria-label={t(locale, "jrSavedJourneys")}>
      <div className="jr-utility-bar">
        <button type="button" className="jr-action" onClick={() => window.print()}>
          <PrinterIcon aria-hidden="true" />
          <span>{t(locale, "jrPrintPdf")}</span>
        </button>
        <button type="button" className="jr-action" onClick={handleCopy}>
          {copied ? <CheckIcon aria-hidden="true" /> : <Link2Icon aria-hidden="true" />}
          <span>{t(locale, copied ? "jrLinkCopied" : "jrCopyLink")}</span>
        </button>
        <button type="button" className={`jr-action${savedNotice ? " is-primary" : ""}`} onClick={handleSave}>
          {savedNotice ? <BookmarkCheckIcon aria-hidden="true" /> : <BookmarkIcon aria-hidden="true" />}
          <span>{t(locale, savedNotice ? "jrSavedJourneyDone" : "jrSaveJourney")}</span>
        </button>
        <button
          type="button"
          className={`jr-action${drawerOpen ? " is-primary" : ""}`}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((o) => !o)}
        >
          <BookmarkIcon aria-hidden="true" />
          <span>
            {t(locale, "jrSavedJourneys")} ({savedList.length})
          </span>
        </button>
      </div>

      {drawerOpen ? (
        <div className="jr-saved-drawer">
          {savedList.length === 0 ? (
            <p className="jr-saved-empty">{t(locale, "jrSavedJourneysEmpty")}</p>
          ) : (
            <ul className="jr-saved-list">
              {savedList.map((item) => {
                const hotel = item.hotelId ? PETRA_HOTELS.find((h) => h.id === item.hotelId) : null;
                const restaurant = item.restaurantId ? PETRA_RESTAURANTS.find((r) => r.id === item.restaurantId) : null;
                return (
                  <li key={item.id} className="jr-saved-item">
                    <div className="jr-saved-copy">
                      <strong>
                        {formatLocalizedVisitDate(locale, item.visitDate)}
                        {item.isCustomized ? ` · ${t(locale, "jrCustomRouteBadge")}` : ""}
                      </strong>
                      <span>
                        {item.stopCount} {t(locale, "jrStopsWord")} · {formatLocalizedHours(locale, item.plannedMinutes)}
                        {hotel ? ` · ${hotel.name[locale]}` : ""}
                        {restaurant ? ` · ${restaurant.name[locale]}` : ""}
                        {item.eventCount > 0 ? ` · +${item.eventCount} ${t(locale, "jrNavEvents")}` : ""}
                      </span>
                    </div>
                    <div className="jr-saved-actions">
                      <Link href={item.href} className="jr-action">
                        {t(locale, "jrOpenSaved")}
                      </Link>
                      <button
                        type="button"
                        className="jr-icon-btn is-danger"
                        onClick={() => handleDelete(item.id)}
                        aria-label={t(locale, "jrDeleteSaved")}
                        title={t(locale, "jrDeleteSaved")}
                      >
                        <Trash2Icon aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
