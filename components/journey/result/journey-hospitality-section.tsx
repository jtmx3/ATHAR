"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRightIcon,
  Building2Icon,
  ExternalLinkIcon,
  MapPinIcon,
  StarIcon,
  UtensilsIcon,
  XIcon,
} from "lucide-react";
import { formatUsdRangeInCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import {
  buildHospitalityMapsUrl,
  PETRA_HOTELS,
  PETRA_RESTAURANTS,
} from "@/lib/hospitality/petra-hospitality";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

export function JourneyHospitalitySection({
  hotelId,
  restaurantId,
  onSelectHotel,
  onSelectRestaurant,
}: {
  hotelId: string | null;
  restaurantId: string | null;
  onSelectHotel: (hotelId: string | null) => void;
  onSelectRestaurant: (restaurantId: string | null) => void;
}) {
  const { locale } = useLocale();
  const { currency } = useCurrency();

  const selectedHotel = useMemo(
    () => (hotelId ? PETRA_HOTELS.find((h) => h.id === hotelId) ?? null : null),
    [hotelId],
  );
  const selectedRestaurant = useMemo(
    () =>
      restaurantId
        ? PETRA_RESTAURANTS.find((r) => r.id === restaurantId) ?? null
        : null,
    [restaurantId],
  );

  return (
    <section
      className="jr-hosp-section"
      id="jr-hospitality"
      aria-labelledby="jr-hospitality-heading"
    >
      <div className="jr-section-heading">
        <div>
          <p className="jr-eyebrow">
            03 <i aria-hidden="true" /> {t(locale, "jrHospitalityEyebrow")}
          </p>
          <h2 id="jr-hospitality-heading">{t(locale, "jrHospitalityHeading")}</h2>
          <p className="jr-section-desc">{t(locale, "jrHospitalityDesc")}</p>
        </div>
      </div>

      <div className="jr-hosp-grid">
        {/* Hotel card */}
        <article className="jr-hosp-card">
          <div className="jr-hosp-card-top">
            <div className="jr-hosp-label">
              <Building2Icon aria-hidden="true" />
              <span>{t(locale, "jrSelectedHotel")}</span>
            </div>
          </div>

          {selectedHotel ? (
            <div className="jr-hosp-detail">
              <div className="jr-hosp-detail-head">
                <h3>{selectedHotel.name[locale]}</h3>
                <span className="jr-hosp-rating" dir="ltr">
                  <StarIcon aria-hidden="true" />
                  {selectedHotel.rating.toFixed(1)} / 10
                </span>
              </div>
              <dl className="jr-hosp-facts">
                <div>
                  <dt>{t(locale, "hotelsPriceLabel")}</dt>
                  <dd>
                    <strong dir="ltr">
                      {formatUsdRangeInCurrency(
                        selectedHotel.minPriceUsd,
                        selectedHotel.maxPriceUsd,
                        currency,
                        locale,
                      )}
                    </strong>{" "}
                    <span>{t(locale, "hotelsPerNight")}</span>
                  </dd>
                </div>
                <div>
                  <dt>
                    <MapPinIcon aria-hidden="true" />
                    {t(locale, "hotelsFromPetraGate")}
                  </dt>
                  <dd>{selectedHotel.distanceLabel[locale]}</dd>
                </div>
              </dl>
              <div className="jr-hosp-actions">
                <a
                  href={buildHospitalityMapsUrl(selectedHotel.googleMapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jr-action jr-action--maps"
                >
                  <ExternalLinkIcon aria-hidden="true" />
                  {t(locale, "openGoogleMaps")}
                </a>
                <button
                  type="button"
                  className="jr-action"
                  onClick={() => onSelectHotel(null)}
                >
                  <XIcon aria-hidden="true" />
                  {t(locale, "jrClearSelection")}
                </button>
              </div>
            </div>
          ) : (
            <p className="jr-hosp-empty">{t(locale, "jrNoHotelSelected")}</p>
          )}

          <div className="jr-hosp-cta-row">
            <Link href="/hotels" className="jr-action is-primary jr-hosp-cta">
              <span>{t(locale, "jrChooseHotelBtn")}</span>
              <ArrowRightIcon className="icon-directional" aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Restaurant card (STRICTLY rating + cuisine + Google Maps only — ZERO prices) */}
        <article className="jr-hosp-card">
          <div className="jr-hosp-card-top">
            <div className="jr-hosp-label">
              <UtensilsIcon aria-hidden="true" />
              <span>{t(locale, "jrSelectedRestaurant")}</span>
            </div>
          </div>

          {selectedRestaurant ? (
            <div className="jr-hosp-detail">
              <div className="jr-hosp-detail-head">
                <h3>{selectedRestaurant.name[locale]}</h3>
                <span className="jr-hosp-rating" dir="ltr">
                  <StarIcon aria-hidden="true" />
                  {selectedRestaurant.rating.toFixed(1)} / 5
                </span>
              </div>
              <dl className="jr-hosp-facts">
                <div>
                  <dt>{t(locale, "restaurantsCuisineLabel")}</dt>
                  <dd>{selectedRestaurant.cuisine[locale]}</dd>
                </div>
              </dl>
              <div className="jr-hosp-actions">
                <a
                  href={buildHospitalityMapsUrl(selectedRestaurant.googleMapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jr-action jr-action--maps"
                >
                  <ExternalLinkIcon aria-hidden="true" />
                  {t(locale, "openGoogleMaps")}
                </a>
                <button
                  type="button"
                  className="jr-action"
                  onClick={() => onSelectRestaurant(null)}
                >
                  <XIcon aria-hidden="true" />
                  {t(locale, "jrClearSelection")}
                </button>
              </div>
            </div>
          ) : (
            <p className="jr-hosp-empty">{t(locale, "jrNoRestaurantSelected")}</p>
          )}

          <div className="jr-hosp-cta-row">
            <Link href="/restaurants" className="jr-action is-primary jr-hosp-cta">
              <span>{t(locale, "jrChooseRestaurantBtn")}</span>
              <ArrowRightIcon className="icon-directional" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
