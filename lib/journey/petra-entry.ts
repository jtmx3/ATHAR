import type { EntryPoint, POIConnection } from "./types";

const official = { confidence: "verified" as const, sourceName: "Visit Petra — Main Trail / Djinn Block Tombs", sourceUrl: "https://visitpetra.jo/en/Trail/1", retrievedOn: "2026-10-05", notes: "Main Trail begins at Visitor Center; Djinn Blocks approximately 400 metres along Bab Al-Siq. https://visitpetra.jo/en/Location/98" };
export const petraEntryPoint: EntryPoint = {
  id: "petra-visitor-center", destinationId: "petra", label: "Petra Visitor Center / Main Trail", mode: "visitor-center-main-trail",
  coordinates: { value: null, provenance: { confidence: "unknown", sourceName: "ATHAR entry policy", notes: "No defensibly sourced Visitor Center coordinate in the current dataset." } },
  provenance: official,
};
const distanceMetres = 400;
const walkingSpeed = 1.2;
const unroundedMinutes = distanceMetres / walkingSpeed / 60;
const limitation = "Derived planning estimate, not a Petra-specific measured walking time. Distance is approximate; terrain, queues and visitor pace may vary.";
export const petraEntryConnections: POIConnection[] = [{
  id: "petra-visitor-center--petra-djinn-blocks", destinationId: "petra", fromPOIId: petraEntryPoint.id, toPOIId: "petra-djinn-blocks",
  bidirectional: false, mode: "walk",
  relationship: { value: { kind: "official-trail", trailId: "petra-main-trail", fromWaypoint: 0, toWaypoint: 1 }, provenance: official },
  travelMinutes: { value: Math.ceil(unroundedMinutes), provenance: { confidence: "estimated", sourceName: "ATHAR distance / walking-speed planning estimate", sourceUrl: "https://www.fhwa.dot.gov/publications/research/safety/pedbike/98107/section2.cfm", retrievedOn: "2026-10-05", notes: limitation } },
  derivation: { distanceMetres: { value: distanceMetres, provenance: official }, walkingSpeedMetresPerSecond: walkingSpeed, unroundedMinutes, rounding: "ceil", methodologicalSourceUrl: "https://www.fhwa.dot.gov/publications/research/safety/pedbike/98107/section2.cfm", limitation },
}];
