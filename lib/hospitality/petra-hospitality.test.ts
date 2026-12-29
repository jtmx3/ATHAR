import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildHospitalityMapsUrl,
  PETRA_HOTELS,
  PETRA_RESTAURANTS,
  sortPetraHotels,
} from "./petra-hospitality";

test("all Petra hotels have verified ratings, valid price ranges, trilingual strings, and Google Maps URLs", () => {
  assert.ok(PETRA_HOTELS.length >= 10);
  const ids = new Set<string>();
  for (const h of PETRA_HOTELS) {
    assert.ok(!ids.has(h.id), `Duplicate hotel id: ${h.id}`);
    ids.add(h.id);
    assert.ok(h.rating > 0 && h.rating <= 10, `Invalid rating for ${h.id}: ${h.rating}`);
    assert.ok(h.ratingSource.trim().length > 0);
    assert.ok(h.minPriceUsd > 0 && h.maxPriceUsd >= h.minPriceUsd, `Invalid price range for ${h.id}`);
    assert.ok(h.priceSource.trim().length > 0);
    assert.ok(h.distanceMeters > 0);
    for (const loc of ["en", "ar", "fr"] as const) {
      assert.ok(h.name[loc].trim().length > 0, `Missing ${loc} name for ${h.id}`);
      assert.ok(h.distanceLabel[loc].trim().length > 0, `Missing ${loc} distance for ${h.id}`);
    }
    assert.match(
      buildHospitalityMapsUrl(h.googleMapsQuery),
      /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=.+/,
    );
  }
});

test("sortPetraHotels orders deterministically by rating and by proximity", () => {
  const byRating = sortPetraHotels(PETRA_HOTELS, "rating");
  assert.equal(byRating[0].id, "petra-canyon-hotel");
  for (let i = 1; i < byRating.length; i++) {
    const prev = byRating[i - 1];
    const curr = byRating[i];
    assert.ok(
      prev.rating > curr.rating ||
        (prev.rating === curr.rating && prev.distanceMeters <= curr.distanceMeters),
    );
  }

  const byProximity = sortPetraHotels(PETRA_HOTELS, "proximity");
  assert.equal(byProximity[0].id, "petra-guest-house");
  assert.equal(byProximity[1].id, "movenpick-resort-petra");
  for (let i = 1; i < byProximity.length; i++) {
    const prev = byProximity[i - 1];
    const curr = byProximity[i];
    assert.ok(
      prev.distanceMeters < curr.distanceMeters ||
        (prev.distanceMeters === curr.distanceMeters && prev.rating >= curr.rating),
    );
  }
});

test("all Petra restaurants have verified ratings, trilingual cuisine types, and Google Maps URLs", () => {
  assert.ok(PETRA_RESTAURANTS.length >= 10);
  const ids = new Set<string>();
  for (const r of PETRA_RESTAURANTS) {
    assert.ok(!ids.has(r.id), `Duplicate restaurant id: ${r.id}`);
    ids.add(r.id);
    assert.ok(r.rating > 0 && r.rating <= 5, `Invalid rating for ${r.id}: ${r.rating}`);
    assert.ok(r.ratingSource.trim().length > 0);
    for (const loc of ["en", "ar", "fr"] as const) {
      assert.ok(r.name[loc].trim().length > 0, `Missing ${loc} name for ${r.id}`);
      assert.ok(r.cuisine[loc].trim().length > 0, `Missing ${loc} cuisine for ${r.id}`);
    }
    assert.match(
      buildHospitalityMapsUrl(r.googleMapsQuery),
      /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=.+/,
    );
  }
});
