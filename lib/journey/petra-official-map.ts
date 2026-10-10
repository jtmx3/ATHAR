import type { GeoCoordinates, KnownValue } from "./types";

// Direct named Point coordinates in Visit Petra's downloadable Android KMZ.
// Longitude/latitude order decoded as WGS84; altitude discarded, no geocoding.
// This verifies the published map pin, not survey accuracy or walked geometry.
// Royal Tombs is a cluster of separate tomb pins: no aggregate point is invented.
export const PETRA_MAP_SOURCE = "https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz";
export const PETRA_MAP_SHA256 = "2DD8EEB8388AC33057E5644C1FE82339D8A34BA8925AD145801F79E402992D6A";
export const petraOfficialMapPoints: Record<string, { label: string } & GeoCoordinates> = {
  "petra-museum": {
    "label": "Petra Museum",
    "latitude": 30.32533910327527,
    "longitude": 35.46782803576667
  },
  "petra-djinn-blocks": {
    "label": "Djinn Blocks",
    "latitude": 30.32223800017846,
    "longitude": 35.46435300134618
  },
  "petra-obelisk-tomb": {
    "label": "Obelisk Tomb",
    "latitude": 30.32146576579854,
    "longitude": 35.46339189910682
  },
  "petra-siq": {
    "label": "Siq",
    "latitude": 30.32195599916253,
    "longitude": 35.46093200071846
  },
  "petra-treasury": {
    "label": "Treasury",
    "latitude": 30.32224900007549,
    "longitude": 35.45168900085116
  },
  "petra-street-of-facades": {
    "label": "Street of Façades",
    "latitude": 30.32289899994862,
    "longitude": 35.44985500065366
  },
  "petra-high-place-of-sacrifice": {
    "label": "High Place of Sacrifice",
    "latitude": 30.32256300052575,
    "longitude": 35.44658399958337
  },
  "petra-theatre": {
    "label": "Main Theater",
    "latitude": 30.32477500025863,
    "longitude": 35.44717600044441
  },
  "petra-colonnaded-street": {
    "label": "Colonnaded Street",
    "latitude": 30.3290319999295,
    "longitude": 35.44404000048655
  },
  "petra-great-temple": {
    "label": "Great Temple",
    "latitude": 30.32871264857374,
    "longitude": 35.44227605963096
  },
  "petra-temple-of-winged-lions": {
    "label": "Winged-Lion Temple",
    "latitude": 30.33031806526486,
    "longitude": 35.44252138682481
  },
  "petra-qasr-al-bint": {
    "label": "Qasr al-Bint",
    "latitude": 30.32973632029524,
    "longitude": 35.44019108705118
  },
  "petra-monastery": {
    "label": "Ad-Dayr",
    "latitude": 30.3381679999481,
    "longitude": 35.43089999927395
  }
};

export function officialMapCoordinate(id: string): KnownValue<GeoCoordinates> | undefined {
  const point = petraOfficialMapPoints[id];
  if (!point) return undefined;
  return {
    value: { latitude: point.latitude, longitude: point.longitude },
    provenance: {
      confidence: "verified",
      sourceName: "Visit Petra — PETRA Digital Offline Map (published map pin)",
      sourceUrl: PETRA_MAP_SOURCE,
      retrievedOn: "2026-10-05",
      notes: 'Named Point "' + point.label + '" in doc.kml; KMZ SHA-256 ' + PETRA_MAP_SHA256 + '. Official prototype map publication; not a survey or a verified walking path.',
    },
  };
}
