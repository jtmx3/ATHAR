import { petraPOIs } from "../petra-data";
import type { POIId } from "../types";

export type VRHotspot = {
  id: string;
  title: string;
  detail: string;
  /** Horizontal angle in degrees; 0 faces the hero monument directly, +90 looks right, -90 looks left. */
  yawDeg: number;
  /** Vertical angle in degrees; 0 is horizon eye-level, + is looking up, - is looking down. */
  pitchDeg: number;
};

export type VRLandmarkPanorama = {
  poiId: POIId;
  panoramaPath: string;
  initialYawDeg: number;
  initialPitchDeg: number;
  hotspots: VRHotspot[];
  disclosure: string;
};

export const VR_PANORAMA_DISCLOSURE =
  "Illustrative 360° VR panorama for immersive exploration — not live site photography.";

const panoramas: readonly VRLandmarkPanorama[] = [
  {
    poiId: "petra-siq",
    panoramaPath: "/panoramas/petra/siq.webp",
    initialYawDeg: 0,
    initialPitchDeg: 4,
    hotspots: [
      { id: "siq-walls", title: "Rising Sandstone Gorge", detail: "Narrow tectonic fissure carved and smoothed by water into walls towering up to 80 meters overhead.", yawDeg: -26, pitchDeg: 28 },
      { id: "siq-channels", title: "Nabataean Water Channels", detail: "Rock-cut gravity aqueducts once carried fresh spring water from Wadi Musa into the ancient city.", yawDeg: 24, pitchDeg: -10 },
      { id: "siq-paving", title: "Ancient Flagstone Trail", detail: "Worn Roman-era stone slabs still guide visitors along the historic ceremonial entrance route.", yawDeg: -16, pitchDeg: -8 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-treasury",
    panoramaPath: "/panoramas/petra/treasury.webp",
    initialYawDeg: 0,
    initialPitchDeg: 6,
    hotspots: [
      { id: "treasury-urn", title: "Tholos & Central Urn", detail: "A sculpted urn crowns the upper rotunda; legend claimed it held pharaoh's gold, giving Al-Khazneh its name.", yawDeg: 0, pitchDeg: 26 },
      { id: "treasury-facade", title: "Corinthian Rock-Cut Facade", detail: "Carved directly from the living sandstone cliff from top down to minimize scaffolding mistakes.", yawDeg: -18, pitchDeg: 4 },
      { id: "treasury-mouth", title: "Siq Canyon Exit", detail: "Look 180° behind you to see the shadowed slot canyon where the dramatic reveal begins.", yawDeg: 176, pitchDeg: 2 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-monastery",
    panoramaPath: "/panoramas/petra/monastery.webp",
    initialYawDeg: 0,
    initialPitchDeg: 4,
    hotspots: [
      { id: "monastery-door", title: "Monumental Portal", detail: "Standing nearly 8 meters tall, the entrance dwarfs visitors on the vast mountain plateau.", yawDeg: 0, pitchDeg: -4 },
      { id: "monastery-urn", title: "Colossal Upper Urn", detail: "At roughly 48 meters wide and 45 meters high, Ad Deir surpasses even the Treasury in scale.", yawDeg: 0, pitchDeg: 25 },
      { id: "monastery-vista", title: "Wadi Araba Horizon", detail: "Turn around 180° for sweeping views across deep sandstone canyons toward the Jordan Valley.", yawDeg: 178, pitchDeg: 2 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-royal-tombs",
    panoramaPath: "/panoramas/petra/royal-tombs.webp",
    initialYawDeg: 0,
    initialPitchDeg: 5,
    hotspots: [
      { id: "royal-urn", title: "Urn Tomb Terrace", detail: "Elevated above grand vaulted arches, offering commanding views over the entire city center.", yawDeg: -24, pitchDeg: 12 },
      { id: "royal-silk", title: "Silk Tomb Strata", detail: "Natural iron and manganese oxides swirl across the cliff face in vivid rose, gold, and violet bands.", yawDeg: 12, pitchDeg: 4 },
      { id: "royal-valley", title: "Lower City Vista", detail: "Look behind toward the ancient basin and the western sandstone mountain massif.", yawDeg: 180, pitchDeg: 1 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-theatre",
    panoramaPath: "/panoramas/petra/theatre.webp",
    initialYawDeg: 0,
    initialPitchDeg: 8,
    hotspots: [
      { id: "theatre-cavea", title: "Rock-Cut Seating Tiers", detail: "Roughly 45 semicircular rows hewn straight into the mountainside could seat several thousand spectators.", yawDeg: -10, pitchDeg: 18 },
      { id: "theatre-tombs", title: "Upper Cliff Tombs", detail: "Earlier Nabataean tomb chambers were sliced open when the theatre expanded into the hillside.", yawDeg: 20, pitchDeg: 28 },
      { id: "theatre-stage", title: "Orchestra & Wadi View", detail: "Turn 180° across the stone orchestra floor toward the sunlit canyon corridor.", yawDeg: 178, pitchDeg: -2 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-great-temple",
    panoramaPath: "/panoramas/petra/great-temple.webp",
    initialYawDeg: 0,
    initialPitchDeg: 5,
    hotspots: [
      { id: "gt-columns", title: "Monumental Colonnade", detail: "Towering fluted sandstone columns framed both lower and upper sacred temenos terraces.", yawDeg: -22, pitchDeg: 14 },
      { id: "gt-capitals", title: "Elephant-Headed Capitals", detail: "Distinctive Nabataean stonework combined Hellenistic orders with desert-trade motifs.", yawDeg: 20, pitchDeg: 8 },
      { id: "gt-terraces", title: "Stepped Civic Complex", detail: "Covering thousands of square meters south of the Colonnaded Street.", yawDeg: 0, pitchDeg: -14 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-high-place-of-sacrifice",
    panoramaPath: "/panoramas/petra/high-place-of-sacrifice.webp",
    initialYawDeg: 0,
    initialPitchDeg: 2,
    hotspots: [
      { id: "hp-altar", title: "Rock-Cut Altar & Basin", detail: "Ceremonial offering table and carved drainage channels atop Jabal al-Madhbah.", yawDeg: -6, pitchDeg: -12 },
      { id: "hp-obelisks", title: "Sacred Twin Obelisks", detail: "Carved by removing surrounding bedrock down to the ridge floor to symbolize the deities.", yawDeg: 24, pitchDeg: 14 },
      { id: "hp-pan", title: "360° Canyon Panorama", detail: "From this summit plateau, Petra's entire rose-sandstone basin unfolds below.", yawDeg: 172, pitchDeg: -4 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-colonnaded-street",
    panoramaPath: "/panoramas/petra/colonnaded-street.webp",
    initialYawDeg: 0,
    initialPitchDeg: 4,
    hotspots: [
      { id: "cs-gate", title: "Temenos Archway Gate", detail: "The triple-bay triumphal arch marks the sacred entrance toward Qasr al-Bint.", yawDeg: 0, pitchDeg: 10 },
      { id: "cs-columns", title: "Civic Boulevard Columns", detail: "Refurbished during the Roman annexation as Petra's bustling commercial thoroughfare.", yawDeg: -26, pitchDeg: 8 },
      { id: "cs-paving", title: "Fitted Stone Roadway", detail: "Original sandstone paving blocks flanked by stepped pedestrian sidewalks.", yawDeg: 4, pitchDeg: -18 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-street-of-facades",
    panoramaPath: "/panoramas/petra/street-of-facades.webp",
    initialYawDeg: 0,
    initialPitchDeg: 6,
    hotspots: [
      { id: "sof-merlons", title: "Crow-Step Tomb Row", detail: "Classic Assyrian-inspired Nabataean stepped merlons crown dozens of multi-tier cliff tombs.", yawDeg: -18, pitchDeg: 16 },
      { id: "sof-chambers", title: "Tiered Burial Chambers", detail: "Smaller family tombs cluster along both canyon walls leading from the Treasury toward the Theatre.", yawDeg: 24, pitchDeg: 6 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-qasr-al-bint",
    panoramaPath: "/panoramas/petra/qasr-al-bint.webp",
    initialYawDeg: 0,
    initialPitchDeg: 5,
    hotspots: [
      { id: "qasr-facade", title: "Freestanding Temple Arch", detail: "Rising roughly 23 meters from its stepped podium, Qasr al-Bint is Petra's largest surviving freestanding Nabataean temple.", yawDeg: 0, pitchDeg: 14 },
      { id: "qasr-altar", title: "Sacred Temenos Plaza", detail: "Worshippers gathered in the open paved courtyard before the grand steps while priests entered the inner sanctuary.", yawDeg: -22, pitchDeg: -8 },
      { id: "qasr-sanctuary", title: "Temenos Gate Corridor", detail: "Look back along the ancient paved walkway leading straight toward the triple-bay Temenos Gate and Colonnaded Street.", yawDeg: 176, pitchDeg: 3 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-obelisk-tomb",
    panoramaPath: "/panoramas/petra/obelisk-tomb.webp",
    initialYawDeg: 0,
    initialPitchDeg: 5,
    hotspots: [
      { id: "obelisk-pyramids", title: "Four Carved Obelisks", detail: "Four tall tapered pyramidal obelisks crown the upper facade, likely honoring members of a prominent Nabataean family.", yawDeg: 0, pitchDeg: 18 },
      { id: "obelisk-triclinium", title: "Bab as-Siq Triclinium", detail: "Directly beneath the tomb lies a carved banquet hall once used for annual funerary feasts honoring the deceased.", yawDeg: 0, pitchDeg: -4 },
      { id: "obelisk-approach", title: "Bab as-Siq Approach Trail", detail: "Turn along the outer sandstone corridor connecting the Visitor Center, Djinn Blocks, and entrance of the Siq.", yawDeg: -102, pitchDeg: 0 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-djinn-blocks",
    panoramaPath: "/panoramas/petra/djinn-blocks.webp",
    initialYawDeg: 0,
    initialPitchDeg: 4,
    hotspots: [
      { id: "djinn-monoliths", title: "Freestanding Rock Cubes", detail: "Massive square monuments detached completely from the cliffside by early Nabataean stonecutters along Bab as-Siq.", yawDeg: 0, pitchDeg: 14 },
      { id: "djinn-carving", title: "Stepped Pilaster Trim", detail: "Simple weathered vertical pilasters and horizontal cornices mark one of Petra's earliest monumental funerary styles.", yawDeg: -24, pitchDeg: 6 },
      { id: "djinn-valley", title: "Outer Wadi Trail", detail: "Follow the stone-bordered path curving eastward back toward the museum trailhead or onward to the Obelisk Tomb.", yawDeg: 108, pitchDeg: 1 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-temple-of-winged-lions",
    panoramaPath: "/panoramas/petra/temple-of-winged-lions.webp",
    initialYawDeg: 0,
    initialPitchDeg: 3,
    hotspots: [
      { id: "wl-sanctuary", title: "Inner Cella & Altar", detail: "The raised sanctuary podium stood inside a richly decorated 1st-century CE temple overlooking Petra's civic center.", yawDeg: 0, pitchDeg: 2 },
      { id: "wl-capitals", title: "Winged Lion Columns", detail: "Named after sculpted winged felines discovered crowning the column capitals, alongside painted plaster and artisan workshops.", yawDeg: -18, pitchDeg: 4 },
      { id: "wl-vista", title: "Colonnaded Basin Panorama", detail: "From this northern ridge, gaze across the Colonnaded Street and Great Temple complex on the canyon floor below.", yawDeg: 120, pitchDeg: 1 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
  {
    poiId: "petra-museum",
    panoramaPath: "/panoramas/petra/petra-museum.webp",
    initialYawDeg: 0,
    initialPitchDeg: 2,
    hotspots: [
      { id: "museum-galleries", title: "Curated Heritage Galleries", detail: "Opened in 2019 beside the Visitor Center, the museum showcases more than 280 archaeological artifacts from Petra.", yawDeg: -28, pitchDeg: 2 },
      { id: "museum-hydraulics", title: "Trade & Water Story", detail: "Displays trace Nabataean hydraulic engineering, caravan trade networks, and everyday life in the ancient capital.", yawDeg: 28, pitchDeg: 2 },
      { id: "museum-sculptures", title: "Nabataean Stonework & Ceramics", detail: "Central vitrines preserve carved sandstone capitals, painted pottery, and delicate terracotta oil lamps.", yawDeg: 0, pitchDeg: -6 },
    ],
    disclosure: VR_PANORAMA_DISCLOSURE,
  },
];

const byPoiId = new Map<POIId, VRLandmarkPanorama>(panoramas.map((p) => [p.poiId, p]));

export const AVAILABLE_VR_PANORAMA_COUNT = panoramas.length;

/**
 * Exact 1-to-1 Google Maps monument names so every Petra landmark opens the matching
 * Google Maps place directly (zero ambiguous bare coordinates or wrong pins).
 */
export const GOOGLE_MAPS_PLACE_QUERIES: Record<POIId, string> = {
  "petra-siq": "Al-Siq, Petra, Jordan",
  "petra-treasury": "Al-Khazneh The Treasury, Petra, Jordan",
  "petra-monastery": "Ad Deir Monastery, Petra, Jordan",
  "petra-qasr-al-bint": "Qasr al-Bint, Petra, Jordan",
  "petra-royal-tombs": "Royal Tombs, Petra, Jordan",
  "petra-theatre": "Petra Theater, Petra, Jordan",
  "petra-great-temple": "Great Temple, Petra, Jordan",
  "petra-high-place-of-sacrifice": "High Place of Sacrifice, Petra, Jordan",
  "petra-colonnaded-street": "Colonnaded Street, Petra, Jordan",
  "petra-street-of-facades": "Street of Facades, Petra, Jordan",
  "petra-obelisk-tomb": "Obelisk Tomb, Petra, Jordan",
  "petra-djinn-blocks": "Djinn Blocks, Petra, Jordan",
  "petra-temple-of-winged-lions": "Temple of the Winged Lions, Petra, Jordan",
  "petra-museum": "The Petra Museum, Wadi Musa, Jordan",
};

export function getVRPanorama(poiId: POIId): VRLandmarkPanorama | undefined {
  return byPoiId.get(poiId);
}

/** Exact keyless Google Maps place URL matching each landmark's official name and monument. */
export function getGoogleMapsPlaceUrl(poiId: POIId): string | null {
  const query = GOOGLE_MAPS_PLACE_QUERIES[poiId];
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Zero-key link to the real Google Street View panorama nearest each POI's coordinates. */
export function getGoogleStreetViewUrl(poiId: POIId): string | null {
  const poi = petraPOIs.find((entry) => entry.id === poiId);
  const coords = poi?.coordinates.value;
  if (!coords || !Number.isFinite(coords.latitude) || !Number.isFinite(coords.longitude)) return null;
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${coords.latitude},${coords.longitude}`;
}
