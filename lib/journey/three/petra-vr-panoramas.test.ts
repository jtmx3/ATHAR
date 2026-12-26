import assert from "node:assert/strict";
import { test } from "node:test";
import { petraPOIs } from "../petra-data";
import { AVAILABLE_VR_PANORAMA_COUNT, getGoogleStreetViewUrl, getVRPanorama, VR_PANORAMA_DISCLOSURE } from "./petra-vr-panoramas";

const VR_IDS = [
  "petra-siq",
  "petra-treasury",
  "petra-monastery",
  "petra-royal-tombs",
  "petra-theatre",
  "petra-great-temple",
  "petra-high-place-of-sacrifice",
  "petra-colonnaded-street",
  "petra-street-of-facades",
];

test("all 9 generated Petra 360 VR panoramas are registered with valid paths and hotspots", () => {
  assert.equal(AVAILABLE_VR_PANORAMA_COUNT, VR_IDS.length);
  for (const id of VR_IDS) {
    const pano = getVRPanorama(id);
    assert.ok(pano, `Missing VR panorama for ${id}`);
    assert.equal(pano.poiId, id);
    assert.match(pano.panoramaPath, /^\/panoramas\/petra\/[a-z-]+\.webp$/);
    assert.ok(Number.isFinite(pano.initialYawDeg));
    assert.ok(Number.isFinite(pano.initialPitchDeg));
    assert.ok(pano.hotspots.length >= 2, `Expected >=2 hotspots for ${id}`);
    assert.equal(pano.disclosure, VR_PANORAMA_DISCLOSURE);
    for (const hs of pano.hotspots) {
      assert.ok(hs.title.length > 0 && hs.detail.length > 0);
      assert.ok(Number.isFinite(hs.yawDeg) && Number.isFinite(hs.pitchDeg));
    }
  }
});

test("unknown POI returns undefined VR panorama and null Street View URL", () => {
  assert.equal(getVRPanorama("missing-poi"), undefined);
  assert.equal(getVRPanorama("toString"), undefined);
  assert.equal(getGoogleStreetViewUrl("missing-poi"), null);
});

test("all 14 canonical Petra POIs produce valid keyless Google Street View URLs", () => {
  for (const poi of petraPOIs) {
    const url = getGoogleStreetViewUrl(poi.id);
    assert.ok(url, `Missing Street View URL for ${poi.id}`);
    assert.match(url, /^https:\/\/www\.google\.com\/maps\/@\?api=1&map_action=pano&viewpoint=-?\d+(\.\d+)?,-?\d+(\.\d+)?$/);
  }
});
