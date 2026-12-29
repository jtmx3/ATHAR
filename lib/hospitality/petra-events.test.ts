import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildEventMapsUrl,
  getEventsForPoi,
  isEventAvailableOnDate,
  PETRA_LANDMARK_EVENTS,
} from "./petra-events";

test("all Petra events have trilingual names/summaries/notes, valid sources, and Google Maps URLs", () => {
  assert.ok(PETRA_LANDMARK_EVENTS.length >= 3);
  const ids = new Set<string>();
  for (const event of PETRA_LANDMARK_EVENTS) {
    assert.ok(!ids.has(event.id), `Duplicate event id: ${event.id}`);
    ids.add(event.id);
    assert.ok(event.source.trim().length > 0);
    for (const locale of ["en", "ar", "fr"] as const) {
      assert.ok(event.name[locale].trim().length > 0);
      assert.ok(event.summary[locale].trim().length > 0);
      assert.ok(event.scheduleLabel[locale].trim().length > 0);
      assert.ok(event.priceNote[locale].trim().length > 0);
    }
    assert.match(
      buildEventMapsUrl(event.googleMapsQuery),
      /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=.+/,
    );
  }
});

test("isEventAvailableOnDate handles Sun–Thu Petra by Night accurately", () => {
  const petraByNight = PETRA_LANDMARK_EVENTS.find((e) => e.id === "petra-by-night");
  assert.ok(petraByNight);
  // 2026-12-30 is Wednesday (3)
  assert.equal(isEventAvailableOnDate(petraByNight, "2026-12-30"), "available");
  // 2027-01-01 is Friday (5)
  assert.equal(isEventAvailableOnDate(petraByNight, "2027-01-01"), "unavailable-day");
  // 2027-01-02 is Saturday (6)
  assert.equal(isEventAvailableOnDate(petraByNight, "2027-01-02"), "unavailable-day");
  // 2027-01-03 is Sunday (0)
  assert.equal(isEventAvailableOnDate(petraByNight, "2027-01-03"), "available");

  const seasonal = PETRA_LANDMARK_EVENTS.find((e) => e.id === "little-petra-seasonal-concerts");
  assert.ok(seasonal);
  assert.equal(isEventAvailableOnDate(seasonal, "2026-12-30"), "seasonal");
});

test("getEventsForPoi links Petra by Night to Treasury and Siq", () => {
  const treasuryEvents = getEventsForPoi("petra-treasury");
  assert.ok(treasuryEvents.some((e) => e.id === "petra-by-night"));
  const siqEvents = getEventsForPoi("petra-siq");
  assert.ok(siqEvents.some((e) => e.id === "petra-by-night"));
});
