import { officialMapCoordinate } from "./petra-official-map";
import type { InterestId, PricingEligibilityQuestionId } from "@/types/journey";
import type {
  ConnectionRelationship,
  DestinationOperations,
  DestinationPricing,
  EligibilityMatcher,
  GeoCoordinates,
  HeritagePOI,
  KnownProvenance,
  KnownValue,
  OperatingSchedule,
  POICategory,
  POIConnection,
  PricingRule,
  RouteGeometry,
  SourcedValue,
  Trail,
  UnknownValue,
} from "./types";

/*
 * SPATIAL DATA STATUS (Prompt #8 review, 2026-09-29)
 * Official named KMZ map pins verified on 2026-10-05 for 13 POIs. Royal Tombs
 * remains DEMO because no aggregate pin is published. No edge path geometry
 * has been matched safely; missing route geometry remains UNKNOWN.
 */
export const petraRouteGeometries: RouteGeometry[] = [];

/*
 * DATA-HONESTY NOTICE — Petra Verified Data Pack V1
 * VERIFIED values come only from official Visit Petra (Petra Development and
 * Tourism Region Authority) pages, and each claim carries its own source:
 * - site & visitor-centre opening hours (2026 summer/winter)
 * - published independent opening hours for 11 POIs; explicit site access for 2
 * - Main Trail and Al Dayr Trail membership/order, plus Al Dayr trail metadata
 * - official entry ticket categories and prices
 * Royal Tombs cluster coordinate, visit durations and walking times remain PROTOTYPE placeholders
 * ("demo"). POI ticketing models and interpretation remain UNKNOWN.
 */

const PETRA = "petra";

/** Date the non-pricing official records were directly reverified against their source content. */
const RETRIEVED_ON = "2026-10-05";
const VISIT_PETRA = "Visit Petra — Petra Development and Tourism Region Authority";

function visitPetra(sourceUrl: string, notes?: string, retrievedOn = RETRIEVED_ON): KnownProvenance {
  return { confidence: "verified", sourceName: VISIT_PETRA, sourceUrl, retrievedOn, notes };
}

function demo<T>(value: T, notes: string): KnownValue<T> {
  return {
    value,
    provenance: {
      confidence: "demo",
      sourceName: "ATHAR prototype placeholder",
      notes,
    },
  };
}

function unknown(notes: string): UnknownValue {
  return {
    value: null,
    provenance: {
      confidence: "unknown",
      sourceName: "Not yet sourced",
      notes,
    },
  };
}

function verified<T>(value: T, provenance: KnownProvenance): KnownValue<T> {
  return { value, provenance };
}

/* ---------------------------------------------------------------- Site hours */

const OPENING_HOURS_URL = "https://visitpetra.jo/en/Openinghours";

export const petraOperations: DestinationOperations = {
  destinationId: PETRA,
  siteAccess: verified<OperatingSchedule>(
    {
      timezone: "Asia/Amman",
      windows: [
        {
          id: "petra-site-summer-2026",
          appliesTo: { kind: "date-range", from: "2026-03-02", to: "2026-10-01", label: "Summer 2026" },
          hours: { opens: "06:00", closes: "18:00" },
          provenance: visitPetra(OPENING_HOURS_URL, "Petra Site & Visitor Center, summer schedule."),
        },
        {
          id: "petra-site-winter-2026",
          appliesTo: { kind: "date-range", from: "2026-10-02", to: "2027-03-01", label: "Winter 2026–27" },
          hours: { opens: "06:30", closes: "17:00" },
          provenance: visitPetra(OPENING_HOURS_URL, "Petra Site & Visitor Center, winter schedule."),
        },
      ],
    },
    visitPetra(OPENING_HOURS_URL, "Dates outside the published 2026 seasons are UNKNOWN."),
  ),
};

/* ---------------------------------------------------------------- POIs */

const COORDINATE_NOTE =
  "Approximate map position for prototype development only. Not survey or GIS verified.";
const DURATION_NOTE =
  "Placeholder visit time for engine development. Not based on visitor data.";

/** A POI page on Visit Petra that publishes daily opening hours. */
function publishedDailyHours(
  poiId: string,
  sourceUrl: string,
  hours: { opens: string; closes: string },
  pageWording: string,
): SourcedValue<OperatingSchedule> {
  const provenance = visitPetra(
    sourceUrl,
    `POI page publishes "${pageWording}" with no dates, so it applies to all dates until superseded.`,
  );
  return verified(
    {
      timezone: "Asia/Amman",
      windows: [
        {
          id: `${poiId}-published-daily`,
          appliesTo: { kind: "all-dates", label: pageWording },
          hours,
          provenance,
        },
      ],
    },
    provenance,
  );
}

function petraPOI(input: {
  id: string;
  name: string;
  alternateNames?: string[];
  category: POICategory;
  demoCoordinates: GeoCoordinates;
  interestTags: InterestId[];
  demoRecommendedMinutes: number;
  availability?: SourcedValue<OperatingSchedule>;
  accessBasis?: HeritagePOI["accessBasis"];
  monumentProvenance?: KnownProvenance;
}): HeritagePOI {
  return {
    id: input.id,
    destinationId: PETRA,
    name: input.name,
    alternateNames: input.alternateNames,
    category: input.category,
    coordinates: officialMapCoordinate(input.id) ?? demo(input.demoCoordinates, COORDINATE_NOTE),
    interestTags: input.interestTags,
    accessBasis: input.accessBasis,
    monumentProvenance: input.monumentProvenance,
    visitDuration: demo(
      { recommendedMinutes: input.demoRecommendedMinutes },
      DURATION_NOTE,
    ),
    availability:
      input.availability ??
      unknown("No POI-specific opening hours published in approved sources; site hours still apply."),
    pricing: unknown("Whether this site is covered by the Petra entry ticket has not been sourced."),
    interpretation: unknown("No sourced interpretation has been entered."),
  };
}

const MAIN_TRAIL_URL_FOR_ACCESS = "https://www.visitpetra.jo/en/Trail/1";

const DAILY_0630_1700 = { opens: "06:30", closes: "17:00" };

export const petraPOIs: HeritagePOI[] = [
  petraPOI({
    id: "petra-museum",
    name: "Petra Museum",
    category: "museum",
    demoCoordinates: { latitude: 30.3222, longitude: 35.4693 },
    interestTags: ["history", "culture"],
    demoRecommendedMinutes: 45,
  }),
  petraPOI({
    id: "petra-djinn-blocks",
    name: "Djinn Blocks",
    alternateNames: ["Djinn Block Tombs"],
    category: "monument",
    demoCoordinates: { latitude: 30.3229, longitude: 35.4643 },
    interestTags: ["history", "architecture"],
    demoRecommendedMinutes: 10,
    availability: publishedDailyHours("petra-djinn-blocks", "https://visitpetra.jo/en/Location/98", DAILY_0630_1700, "Daily 06:30–17:00"),
  }),
  petraPOI({
    id: "petra-obelisk-tomb",
    name: "Obelisk Tomb",
    alternateNames: ["Bab as-Siq Triclinium"],
    category: "tomb",
    demoCoordinates: { latitude: 30.3227, longitude: 35.4622 },
    interestTags: ["history", "architecture"],
    demoRecommendedMinutes: 10,
    availability: publishedDailyHours("petra-obelisk-tomb", "https://visitpetra.jo/en/Location/99", DAILY_0630_1700, "Daily 06:30–17:00"),
  }),
  petraPOI({
    id: "petra-siq",
    name: "Siq",
    alternateNames: ["As-Siq", "The Siq"],
    category: "passage",
    demoCoordinates: { latitude: 30.3224, longitude: 35.4573 },
    interestTags: ["photography", "adventure", "history"],
    demoRecommendedMinutes: 40,
    availability: publishedDailyHours(
      "petra-siq",
      "https://www.visitpetra.jo/en/Location/25",
      DAILY_0630_1700,
      "Daily 06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-treasury",
    name: "Treasury",
    alternateNames: ["Al-Khazneh", "Al Khazna"],
    category: "tomb",
    demoCoordinates: { latitude: 30.3222, longitude: 35.4515 },
    interestTags: ["architecture", "photography", "history"],
    demoRecommendedMinutes: 30,
    availability: publishedDailyHours(
      "petra-treasury",
      "https://visitpetra.jo/en/Location/2",
      DAILY_0630_1700,
      "Daily 06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-street-of-facades",
    accessBasis: verified("INHERITED_SITE_WINDOW", visitPetra(MAIN_TRAIL_URL_FOR_ACCESS, "Outdoor route area on the Main Trail; site access only, no independent Street of Facades schedule asserted.")),
    name: "Street of Facades",
    category: "street",
    demoCoordinates: { latitude: 30.3241, longitude: 35.4488 },
    interestTags: ["architecture", "history"],
    demoRecommendedMinutes: 15,
  }),
  petraPOI({
    id: "petra-high-place-of-sacrifice",
    name: "High Place of Sacrifice",
    category: "high-place",
    demoCoordinates: { latitude: 30.3203, longitude: 35.4478 },
    interestTags: ["adventure", "photography", "culture"],
    demoRecommendedMinutes: 30,
    availability: publishedDailyHours("petra-high-place-of-sacrifice", "https://visitpetra.jo/en/Location/128", DAILY_0630_1700, "Daily 06:30–17:00"),
  }),
  petraPOI({
    id: "petra-theatre",
    name: "Theatre",
    alternateNames: ["The Theater"],
    category: "theatre",
    demoCoordinates: { latitude: 30.3257, longitude: 35.4474 },
    interestTags: ["architecture", "history", "culture"],
    demoRecommendedMinutes: 20,
    availability: publishedDailyHours(
      "petra-theatre",
      "https://www.visitpetra.jo/en/Location/8",
      DAILY_0630_1700,
      "06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-royal-tombs",
    name: "Royal Tombs",
    category: "tomb",
    demoCoordinates: { latitude: 30.3276, longitude: 35.4497 },
    interestTags: ["architecture", "history", "photography"],
    demoRecommendedMinutes: 45,
    availability: publishedDailyHours(
      "petra-royal-tombs",
      "https://www.visitpetra.jo/en/Location/105",
      DAILY_0630_1700,
      "Daily 06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-colonnaded-street",
    name: "Colonnaded Street",
    category: "street",
    demoCoordinates: { latitude: 30.3289, longitude: 35.4438 },
    interestTags: ["history", "architecture"],
    demoRecommendedMinutes: 20,
    availability: publishedDailyHours(
      "petra-colonnaded-street",
      "https://www.visitpetra.jo/en/Location/107",
      DAILY_0630_1700,
      "Daily 06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-great-temple",
    name: "Great Temple",
    alternateNames: ["The Great Temple Complex"],
    category: "temple",
    demoCoordinates: { latitude: 30.3283, longitude: 35.4416 },
    interestTags: ["history", "architecture"],
    demoRecommendedMinutes: 30,
    availability: publishedDailyHours(
      "petra-great-temple",
      "https://www.visitpetra.jo/en/Location/110",
      DAILY_0630_1700,
      "Daily 06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-temple-of-winged-lions",
    monumentProvenance: { confidence: "verified", sourceName: "PDTRA — The Temple of the Winged Lions", sourceUrl: "https://pdtra.gov.jo/EN/ListDetails/Historical_Location/1234/28", retrievedOn: RETRIEVED_ON, notes: "Confirms this Petra monument, not independent operating hours." },
    accessBasis: verified("INHERITED_SITE_WINDOW", visitPetra(OPENING_HOURS_URL, "Site access bound for the outdoor monument identified by PDTRA and the official park map. No independent temple opening schedule or guaranteed interior access asserted.")),
    name: "Temple of the Winged Lions",
    category: "temple",
    demoCoordinates: { latitude: 30.3302, longitude: 35.4419 },
    interestTags: ["history", "culture"],
    demoRecommendedMinutes: 15,
  }),
  petraPOI({
    id: "petra-qasr-al-bint",
    name: "Qasr al-Bint",
    alternateNames: ["Qasr al-Bint Temple Complex"],
    category: "temple",
    demoCoordinates: { latitude: 30.3292, longitude: 35.4396 },
    interestTags: ["history", "architecture", "culture"],
    demoRecommendedMinutes: 20,
    availability: publishedDailyHours(
      "petra-qasr-al-bint",
      "https://visitpetra.jo/en/Location/84",
      DAILY_0630_1700,
      "Daily 06:30–17:00",
    ),
  }),
  petraPOI({
    id: "petra-monastery",
    name: "Monastery",
    alternateNames: ["Ad Deir", "Al Dayr"],
    category: "tomb",
    demoCoordinates: { latitude: 30.3387, longitude: 35.4323 },
    interestTags: ["architecture", "adventure", "photography"],
    demoRecommendedMinutes: 45,
    availability: publishedDailyHours("petra-monastery", "https://visitpetra.jo/en/Location/90", DAILY_0630_1700, "Daily 06:30–17:00"),
  }),
];

/* ---------------------------------------------------------------- Pricing */

const FEES_URL = "https://www.visitpetra.jo/en/Petrafees";
const fees = (notes?: string) => visitPetra(FEES_URL, notes, "2026-09-29");

const ELIGIBILITY = {
  jordanian: "petra-jordanian",
  resident: "petra-resident",
  temporaryPassport: "petra-temporary-passport-holder",
  arab: "petra-arab",
  nonAccommodated: "petra-non-accommodated-visitor",
  accommodated: "petra-accommodated-visitor",
} as const;

function entryRule(
  id: string,
  eligibilityId: string,
  ticketType: string,
  amountJOD: number,
  ticketDurationDays?: number,
): PricingRule {
  return {
    id,
    destinationId: PETRA,
    item: { kind: "destination-entry" },
    eligibilityId,
    ticketType,
    ticketDurationDays,
    amountJOD,
    provenance: fees(),
  };
}

const matchWhen = (
  eligibilityId: string,
  questionId: PricingEligibilityQuestionId,
  answer: "yes" | "no",
): EligibilityMatcher => ({
  eligibilityId,
  conditions: [{ questionId, answer }],
  provenance: fees(),
});

export const petraPricing: DestinationPricing = {
  destinationId: PETRA,
  eligibilityCategories: [
    { id: ELIGIBILITY.jordanian, destinationId: PETRA, label: "Jordanians", provenance: fees() },
    { id: ELIGIBILITY.resident, destinationId: PETRA, label: "Residents", provenance: fees() },
    {
      id: ELIGIBILITY.temporaryPassport,
      destinationId: PETRA,
      label: "Temporary Passport Holders",
      provenance: fees(),
    },
    { id: ELIGIBILITY.arab, destinationId: PETRA, label: "Arabs", provenance: fees() },
    {
      id: ELIGIBILITY.nonAccommodated,
      destinationId: PETRA,
      label: "Non-Accommodated Visitors in Jordan",
      description: "Visitors not staying overnight in Jordan.",
      provenance: fees(),
    },
    {
      id: ELIGIBILITY.accommodated,
      destinationId: PETRA,
      label: "Accommodated Visitors",
      description: "Visitors staying overnight in Jordan.",
      provenance: fees(),
    },
  ],
  visitorCategoryMappings: {
    jordanian: {
      status: "mapped",
      eligibilityIds: [ELIGIBILITY.jordanian],
      provenance: fees('The planner category "Jordanian" corresponds directly to the official "Jordanians" class.'),
    },
    international: {
      status: "matchers",
      provenance: fees(
        "Each official class is matched only by the answer that corresponds directly to it. The fees page does not say which class applies when a visitor satisfies more than one, so no precedence is recorded.",
      ),
      questions: [
        "residentInJordan",
        "temporaryPassportHolder",
        "arabNationality",
        "staysOvernightInJordan",
      ],
      matchers: [
        matchWhen(ELIGIBILITY.resident, "residentInJordan", "yes"),
        matchWhen(ELIGIBILITY.temporaryPassport, "temporaryPassportHolder", "yes"),
        matchWhen(ELIGIBILITY.arab, "arabNationality", "yes"),
        matchWhen(ELIGIBILITY.accommodated, "staysOvernightInJordan", "yes"),
        matchWhen(ELIGIBILITY.nonAccommodated, "staysOvernightInJordan", "no"),
      ],
      precedence: [],
    },
  },
  rules: [
    entryRule("petra-entry-jordanian", ELIGIBILITY.jordanian, "General ticket", 1),
    entryRule("petra-entry-resident", ELIGIBILITY.resident, "General ticket", 10),
    entryRule("petra-entry-temporary-passport", ELIGIBILITY.temporaryPassport, "General ticket", 10),
    entryRule("petra-entry-arab", ELIGIBILITY.arab, "General ticket", 30),
    entryRule("petra-entry-non-accommodated-1d", ELIGIBILITY.nonAccommodated, "One Day Visit", 90, 1),
    entryRule("petra-entry-accommodated-1d", ELIGIBILITY.accommodated, "One Day", 50, 1),
    entryRule("petra-entry-accommodated-2d", ELIGIBILITY.accommodated, "Two Days", 55, 2),
    entryRule("petra-entry-accommodated-3d", ELIGIBILITY.accommodated, "Three Days", 60, 3),
  ],
};

/* ---------------------------------------------------------------- Trails */

const MAIN_TRAIL_URL = "https://www.visitpetra.jo/en/Trail/1";
const AL_DAYR_TRAIL_URL = "https://www.visitpetra.jo/en/Trail/22";

export const petraTrails: Trail[] = [
  {
    id: "petra-main-trail",
    destinationId: PETRA,
    name: "Main Trail",
    waypoints: [
      { label: "Visitor Center", poiId: null },
      { label: "Djinn Block Tombs", poiId: "petra-djinn-blocks" },
      { label: "Obelisk Tomb", poiId: "petra-obelisk-tomb" },
      { label: "Siq", poiId: "petra-siq" },
      { label: "Treasury", poiId: "petra-treasury" },
      { label: "Street / Outer Siq area", poiId: "petra-street-of-facades" },
      { label: "Theatre", poiId: "petra-theatre" },
      { label: "Colonnaded Street", poiId: "petra-colonnaded-street" },
      { label: "Great Temple area", poiId: "petra-great-temple" },
      { label: "Qasr al-Bint", poiId: "petra-qasr-al-bint" },
    ],
    oneWayDistanceKm: verified(3.9, visitPetra(MAIN_TRAIL_URL, "Published one-way trail distance; not edge geometry.")),
    duration: unknown("Published Hours label uses 1.30 - 1.45 without defining decimal or hours/minutes notation; exact wording retained."),
    publishedDuration: verified("1.30 - 1.45 Hours/Non-stop", visitPetra(MAIN_TRAIL_URL)),
    start: verified("Wadi Musa/Petra Visitor Center", visitPetra(MAIN_TRAIL_URL)),
    end: verified("Petra/Qasr al Bint", visitPetra(MAIN_TRAIL_URL)),
    difficulty: verified("Easy", visitPetra(MAIN_TRAIL_URL)),
    provenance: visitPetra(MAIN_TRAIL_URL, "Verifies trail membership and order only, not per-edge walking times."),
  },
  {
    id: "petra-al-dayr-trail-1",
    destinationId: PETRA,
    name: "Al Dayr Trail 1",
    waypoints: [
      { label: "Qasr al-Bint stairway", poiId: "petra-qasr-al-bint" },
      { label: "Monastery / ad-Dayr", poiId: "petra-monastery" },
    ],
    oneWayDistanceKm: unknown("Official page conflicts: distance heading 2 km; narrative approximately 1.6 km. Neither chosen as a reconciled distance."),
    publishedDistanceClaims: [
      { label: "One-way walking distance heading", km: 2, provenance: visitPetra(AL_DAYR_TRAIL_URL) },
      { label: "Narrative approximate distance", km: 1.6, provenance: visitPetra(AL_DAYR_TRAIL_URL) },
    ],
    duration: unknown("Published as 1.30 - 1.45 without explicit unit/notation; exact wording retained separately."),
    publishedDuration: verified("1.30 - 1.45", visitPetra(AL_DAYR_TRAIL_URL)),
    start: verified("Qasr al-Bint stairway", visitPetra(AL_DAYR_TRAIL_URL)),
    end: verified("Monastery", visitPetra(AL_DAYR_TRAIL_URL)),
    difficulty: verified("Easy/Moderate", visitPetra(AL_DAYR_TRAIL_URL)),
    provenance: visitPetra(AL_DAYR_TRAIL_URL, "Verifies the trail relationship, not a POI visit duration."),
  },
];

/* ---------------------------------------------------------------- Connections */

const ROUTE_NOTE =
  "Prototype walking-time assumption for engine development. Not measured and not derived from straight-line distance.";

function trailSegment(from: string, to: string): SourcedValue<ConnectionRelationship> {
  for (const trail of petraTrails) {
    const fromWaypoint = trail.waypoints.findIndex((w) => w.poiId === from);
    if (fromWaypoint >= 0 && trail.waypoints[fromWaypoint + 1]?.poiId === to) {
      return verified(
        { kind: "official-trail", trailId: trail.id, fromWaypoint, toWaypoint: fromWaypoint + 1 },
        visitPetra(trail.provenance.sourceUrl!, `Consecutive waypoints on the official ${trail.name}.`),
      );
    }
  }
  return demo({ kind: "prototype-link" }, "Connection assumed for engine development; not on an approved official trail source.");
}

function walk(from: string, to: string, demoMinutes: number, travelNote = ROUTE_NOTE): POIConnection {
  return {
    id: `${from}--${to}`,
    destinationId: PETRA,
    fromPOIId: from,
    toPOIId: to,
    bidirectional: true,
    mode: "walk",
    relationship: trailSegment(from, to),
    travelMinutes: demo(demoMinutes, travelNote),
  };
}

export const petraConnections: POIConnection[] = [
  walk("petra-museum", "petra-djinn-blocks", 10),
  walk("petra-djinn-blocks", "petra-obelisk-tomb", 5),
  walk("petra-obelisk-tomb", "petra-siq", 5),
  walk("petra-siq", "petra-treasury", 5),
  walk("petra-treasury", "petra-street-of-facades", 10),
  walk("petra-street-of-facades", "petra-high-place-of-sacrifice", 45),
  walk("petra-street-of-facades", "petra-theatre", 5),
  walk("petra-theatre", "petra-royal-tombs", 10),
  walk("petra-theatre", "petra-colonnaded-street", 10),
  walk("petra-colonnaded-street", "petra-great-temple", 5),
  walk("petra-colonnaded-street", "petra-temple-of-winged-lions", 5),
  walk("petra-great-temple", "petra-qasr-al-bint", 5),
  walk("petra-temple-of-winged-lions", "petra-qasr-al-bint", 5),
  walk(
    "petra-qasr-al-bint",
    "petra-monastery",
    50,
    `${ROUTE_NOTE} Official Al Dayr Trail 1 publishes 1.30 - 1.45 for the whole trail. That trail-level label does not verify this 50-minute scheduling placeholder.`,
  ),
];
