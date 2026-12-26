import assert from "node:assert/strict";
import { test } from "node:test";
import { petraPOIs } from "@/lib/journey/petra-data";
import { getVRPanorama } from "@/lib/journey/three/petra-vr-panoramas";
import { getLocalizedPoiFacts, PETRA_POI_I18N, UI_STRINGS, VR_HOTSPOT_I18N } from "./translations";

test("all 14 canonical Petra POIs have non-empty EN, AR, FR names, voice stories, and architectural facts", () => {
  for (const poi of petraPOIs) {
    const entry = PETRA_POI_I18N[poi.id];
    assert.ok(entry, `Missing i18n entry for ${poi.id}`);
    for (const locale of ["en", "ar", "fr"] as const) {
      assert.ok(entry.name[locale].trim().length > 0, `Empty ${locale} name for ${poi.id}`);
      assert.ok(entry.voiceStory[locale].trim().length > 40, `Short/empty ${locale} voiceStory for ${poi.id}`);
      const facts = getLocalizedPoiFacts(locale, poi.id);
      assert.equal(facts.length, 3, `Expected 3 facts for ${poi.id} in ${locale}`);
      for (const fact of facts) {
        assert.ok(fact.trim().length > 0, `Empty ${locale} fact for ${poi.id}`);
      }
    }
  }
});

test("every registered VR hotspot has EN, AR, FR title and detail", () => {
  for (const poi of petraPOIs) {
    const pano = getVRPanorama(poi.id);
    if (!pano) continue;
    for (const hs of pano.hotspots) {
      const entry = VR_HOTSPOT_I18N[hs.id];
      assert.ok(entry, `Missing hotspot i18n for ${hs.id}`);
      for (const locale of ["en", "ar", "fr"] as const) {
        assert.ok(entry.title[locale].trim().length > 0, `Empty ${locale} title for hotspot ${hs.id}`);
        assert.ok(entry.detail[locale].trim().length > 0, `Empty ${locale} detail for hotspot ${hs.id}`);
      }
    }
  }
});

test("all UI string keys provide EN, AR, FR translations", () => {
  for (const [key, entry] of Object.entries(UI_STRINGS)) {
    for (const locale of ["en", "ar", "fr"] as const) {
      assert.ok(entry[locale].trim().length > 0, `Empty ${locale} UI string for ${key}`);
    }
  }
});
