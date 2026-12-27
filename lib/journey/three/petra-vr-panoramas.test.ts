import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { petraPOIs } from "../petra-data";
import { AVAILABLE_VR_PANORAMA_COUNT, getGoogleMapsPlaceUrl, getGoogleStreetViewUrl, getVRPanorama, VR_PANORAMA_DISCLOSURE } from "./petra-vr-panoramas";

test("all 14 canonical Petra POIs have registered 360 VR panoramas with valid on-disk WebP files and hotspots", () => {
  assert.equal(AVAILABLE_VR_PANORAMA_COUNT, petraPOIs.length);
  for (const poi of petraPOIs) {
    const id = poi.id;
    const pano = getVRPanorama(id);
    assert.ok(pano, `Missing VR panorama for ${id}`);
    assert.equal(pano.poiId, id);
    assert.match(pano.panoramaPath, /^\/panoramas\/petra\/[a-z-]+\.webp$/);
    const diskPath = path.join(process.cwd(), "public", pano.panoramaPath.replace(/^\//, ""));
    assert.ok(existsSync(diskPath), `Missing panorama WebP on disk: ${diskPath}`);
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

test("all 14 canonical Petra POIs map to exact Google Maps place search URLs", () => {
  for (const poi of petraPOIs) {
    const url = getGoogleMapsPlaceUrl(poi.id);
    assert.ok(url, `Missing Google Maps Place URL for ${poi.id}`);
    assert.match(url, /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=.+/);
  }
  assert.equal(getGoogleMapsPlaceUrl("missing-poi"), null);
});
