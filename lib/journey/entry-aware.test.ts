import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { JourneyPreferences } from "@/types/journey";
import { JourneyTimeline } from "@/components/journey/result/journey-timeline";
import { JourneyReportView } from "@/components/journey/result/journey-report-view";
import { petraEntryPoint, petraEntryConnections } from "./petra-entry";
import { petraPOIs, petraConnections, petraPricing, petraOperations } from "./petra-data";
import { buildJourneyReport } from "./report/build-journey-report";
import { buildJourneySpatialView } from "./spatial/journey-spatial-view";
import { buildJourneyMapModel } from "./spatial/journey-map-model";
import { buildJourney3DViewModel } from "./spatial/journey-3d-view-model";
import { generateJourneyFromDataset } from "./engine/generate-journey";
import { runHardGate } from "./engine/hard-gate";
import { createConnectionRoutePlanner } from "./engine/routing";
import type { JourneyDataset, JourneyResult } from "./engine/types";

const base: JourneyDataset = { pois: petraPOIs, connections: petraConnections, pricing: petraPricing, siteAccess: petraOperations.siteAccess, entryPoint: petraEntryPoint, entryConnections: petraEntryConnections };
const prefs: JourneyPreferences = { destination: "petra", visitorCategory: "jordanian", visitDate: "2026-10-16", startTime: "08:00", availableMinutes: 480, interests: ["architecture"], budgetJOD: 100 };
const run = (changes: Partial<JourneyPreferences> = {}, dataset = base) => generateJourneyFromDataset({ ...prefs, ...changes }, dataset);
/** Keep all route vertices; make exactly one visit relevant without forcing engine selection. */
function only(id: string): JourneyDataset {
  return { ...structuredClone(base), pois: base.pois.map(p => ({ ...p, interestTags: p.id === id ? ["architecture"] : [] })) };
}
const names = Object.fromEntries(petraPOIs.map(p => [p.id, p.name]));
const spatial = (r: JourneyResult) => buildJourneySpatialView(r, { pois: base.pois, connections: base.connections, routeGeometries: [] });
function gate(r: JourneyResult) {
  return runHardGate({ entryPoint: r.entryPoint ?? undefined, entryWaitMinutes: r.entryWaitMinutes, stops: r.stops, totals: { visit: r.totalVisitMinutes, travel: r.totalTravelMinutes, wait: r.totalWaitMinutes, journey: r.totalJourneyMinutes }, availableMinutes: r.availableMinutes, startMinutes: 480, visitDate: prefs.visitDate, cost: r.cost, poisById: new Map(base.pois.map(p => [p.id,p])), connectionsById: new Map([...base.entryConnections!, ...base.connections].map(c => [c.id,c])), siteAccess: base.siteAccess });
}

test("entry 1: exactly one supported Visitor Center mode, unresolved coordinates", () => {
  assert.equal(petraEntryPoint.id, "petra-visitor-center"); assert.equal(petraEntryPoint.mode, "visitor-center-main-trail");
  assert.equal(petraEntryPoint.provenance.confidence, "verified"); assert.equal(petraEntryPoint.coordinates.value, null);
});
test("entry 2: start means arrival at entry, first visit follows access", () => {
  const r = run({}, only("petra-djinn-blocks")); assert.equal(r.status, "success");
  assert.equal(r.startTime,"08:00"); assert.equal(r.stops[0].visitStartTime.time,"08:06"); assert.equal(r.totalJourneyMinutes,16);
});
test("entry 3: six minutes are estimated; official relationship and distance remain separate", () => {
  const c = petraEntryConnections[0]; assert.equal(c.travelMinutes.value,6); assert.equal(c.travelMinutes.provenance.confidence,"estimated");
  assert.equal(c.relationship.provenance.confidence,"verified"); assert.equal(c.derivation?.distanceMetres.provenance.confidence,"verified");
  assert.ok(petraConnections.every(c => c.travelMinutes.provenance.confidence === "demo"));
});
test("entry 4: full derivation survives result and report serialization", () => {
  const r = run({},only("petra-treasury")); const report = buildJourneyReport(r,only("petra-treasury"))!;
  const derivation = JSON.parse(JSON.stringify(report)).entry.access.segments[0].derivation;
  assert.equal(derivation.distanceMetres.value,400); assert.equal(derivation.walkingSpeedMetresPerSecond,1.2);
  assert.equal(derivation.unroundedMinutes,400/1.2/60); assert.equal(derivation.rounding,"ceil"); assert.match(derivation.limitation,/not a Petra-specific measured/);
  assert.match(derivation.methodologicalSourceUrl,/fhwa/);
});
test("entry 5: every successful first stop has represented positive inbound travel", () => {
  for (const minutes of [30,60,120,240,480,720]) { const r=run({availableMinutes:minutes}); assert.equal(r.status,"success"); assert.ok(r.entryAccess); assert.ok(r.stops[0].travelFromPreviousMinutes>=6); assert.equal(r.entryAccess.route.fromPOIId,petraEntryPoint.id); assert.deepEqual(gate(r),[]); }
});
test("entry 6: Treasury first pays full Visitor Center / Bab Al-Siq / Siq access", () => {
  const r=run({},only("petra-treasury")); assert.equal(r.status,"success"); assert.deepEqual(r.entryAccess?.route.poiPath,["petra-visitor-center","petra-djinn-blocks","petra-obelisk-tomb","petra-siq","petra-treasury"]);
  assert.equal(r.entryAccess?.travelMinutes,21); assert.equal(r.stops[0].visitStartTime.time,"08:21"); assert.equal(r.totalJourneyMinutes,51);
});
test("entry 7: Monastery first pays 106 minutes access before its 45-minute visit", () => {
  const r=run({},only("petra-monastery")); assert.equal(r.status,"success"); assert.equal(r.entryAccess?.travelMinutes,106); assert.equal(r.totalJourneyMinutes,151); assert.equal(r.stops[0].visitStartTime.time,"09:46");
});
test("entry 8: deep first stops pay their entire graph access", () => {
  for (const [id,minutes] of [["petra-qasr-al-bint",56],["petra-great-temple",51],["petra-temple-of-winged-lions",51]] as const) { const r=run({},only(id)); assert.equal(r.status,"success"); assert.equal(r.entryAccess?.travelMinutes,minutes); assert.equal(r.totalTravelMinutes,minutes); }
});
test("entry 9: Siq may be transit without a selected visit", () => {
  const r=run({},only("petra-treasury")); assert.equal(r.stops.length,1); assert.ok(r.entryAccess?.transitPath.some(v=>v.id==="petra-siq")); assert.ok(!r.stops.some(s=>s.poiId==="petra-siq"));
});
test("entry 10: routing includes interest-mismatched transit vertices", () => {
  const r=run({interests:["architecture"]},only("petra-treasury")); assert.ok(r.diagnostics.exclusions.some(e=>e.poiId==="petra-siq"&&e.reason==="no-matching-interest")); assert.ok(r.entryAccess?.route.poiPath.includes("petra-siq"));
});
test("entry 11: transit receives no dwell", () => { const r=run({},only("petra-treasury")); assert.equal(r.totalVisitMinutes,30); assert.equal(r.totalWaitMinutes,0); assert.equal(r.totalJourneyMinutes,51); });
test("entry 12: transit adds no ticket records or repeated entry fee", () => { const r=run({},only("petra-treasury")); assert.equal(r.cost.lines.length,1); assert.equal(r.cost.lines[0].item,"destination-entry"); assert.equal(r.cost.verifiedSubtotalJOD,1); });
test("entry 13: selection includes access before accepting a seed, exact time boundary", () => {
  const source=only("petra-treasury"); const failed=run({availableMinutes:50},source); assert.notEqual(failed.status,"success"); assert.equal(failed.failure?.primaryReason.code,"INSUFFICIENT_AVAILABLE_TIME");
  if(failed.failure?.primaryReason.code==="INSUFFICIENT_AVAILABLE_TIME") { assert.equal(failed.failure.primaryReason.evidence.minimumRequiredMinutes,51); assert.equal(failed.failure.primaryReason.evidence.requirements[0].confidence,"demo"); }
  assert.equal(run({availableMinutes:51},source).status,"success");
});
test("entry 14: access participates in verified closing constraints", () => { assert.equal(run({startTime:"16:09"},only("petra-treasury")).status,"success"); assert.notEqual(run({startTime:"16:10"},only("petra-treasury")).status,"success"); });
test("entry 15: late-start Monastery cannot teleport; demo travel is not a verified proof", () => {
  const r=run({startTime:"15:11"},only("petra-monastery")); assert.notEqual(r.status,"success"); assert.equal(r.failure?.primaryReason.code,"INSUFFICIENT_VERIFIED_OPERATIONAL_DATA"); assert.ok(r.failure?.reasons.every(reason=>reason.code!=="OUTSIDE_VERIFIED_OPENING_HOURS"));
});
test("entry 16: unknown required entry duration never becomes zero", () => {
  const d=structuredClone(base); d.entryConnections![0].travelMinutes={value:null,provenance:{confidence:"unknown",sourceName:"Unresolved test segment"}};
  const r=run({},d); assert.notEqual(r.status,"success"); assert.ok(r.diagnostics.unusableConnectionIds.includes(petraEntryConnections[0].id)); assert.equal(r.entryAccess,null);
  assert.ok(r.failure?.primaryReason.code==="INSUFFICIENT_VERIFIED_OPERATIONAL_DATA"&&r.failure.primaryReason.evidence.fields.includes("entryAccess"));
});
test("entry 17: disconnected first stop and missing entry fail honestly", () => {
  for(const d of [{...base,entryConnections:[]},{...base,entryPoint:undefined}]) { const r=run({},d); assert.notEqual(r.status,"success"); assert.equal(r.entryAccess,null); assert.equal(r.failure?.scope,"current-engine-attempt"); }
});
test("entry 18: directionality is respected, never implicitly reversed", () => {
  const c=petraEntryConnections[0]; const planner=createConnectionRoutePlanner(base.pois,[c,...base.connections],petraEntryPoint);
  assert.ok(planner.route(petraEntryPoint.id,"petra-djinn-blocks")); assert.equal(planner.route("petra-djinn-blocks",petraEntryPoint.id),null);
  const r=run({}, {...base,entryConnections:[{...c,fromPOIId:c.toPOIId,toPOIId:c.fromPOIId}]}); assert.notEqual(r.status,"success");
});
test("entry 19: deterministic, serializable and does not mutate the input snapshot", () => { const source=structuredClone(base),before=structuredClone(source); const a=run({},source); assert.deepEqual(a,run({},source)); assert.deepEqual(source,before); assert.deepEqual(JSON.parse(JSON.stringify(a.entryAccess)),JSON.parse(JSON.stringify(run({},source).entryAccess))); });
test("entry 20: report includes access and engine totals, confidence stays demo for Treasury access", () => {
  const source=only("petra-treasury"),r=run({},source),report=buildJourneyReport(r,source,spatial(r))!;
  assert.equal(report.schedule.plannedMinutes,r.totalJourneyMinutes); assert.equal(report.schedule.travelMinutes,21); assert.deepEqual(report.entry.access,r.entryAccess); assert.equal(report.entry.access?.travelTimeConfidence,"demo"); assert.equal(report.entry.access?.relationshipConfidence,"verified");
  const html=renderToStaticMarkup(createElement(JourneyReportView,{report})); assert.match(html,/Petra Visitor Center/); assert.match(html,/21 min access travel/); assert.match(html,/5.56 min/); assert.ok(!html.includes("no incoming journey leg"));
});
test("entry 21: timeline shows unnumbered entry/access followed by one actual visit", () => {
  const r=run({},only("petra-treasury")); const html=renderToStaticMarkup(createElement(JourneyTimeline,{entry:spatial(r).entry,stops:r.stops,names}));
  assert.match(html,/Start: Petra Visitor Center/); assert.match(html,/21 min access travel/); assert.match(html,/08:21/); assert.equal((html.match(/id="journey-stop-/g)??[]).length,1);
  assert.equal(r.totalJourneyMinutes,r.totalVisitMinutes+r.totalTravelMinutes+r.totalWaitMinutes);
});
test("entry 22: map and 3D share access metadata without fabricated entry or transit landmarks", () => {
  const r=run({},only("petra-treasury")),view=spatial(r),map=buildJourneyMapModel(view),three=buildJourney3DViewModel(view);
  assert.deepEqual(map.entry?.access,r.entryAccess); assert.deepEqual(three.entry?.access,r.entryAccess); assert.equal(map.markers.length,1); assert.equal(three.stops.length,1); assert.equal(map.entry?.point?.coordinates.value,null); assert.equal(map.connections.length,0); assert.equal(three.connections.length,0);
});
for(const [visitorCategory,overnight,price,index] of [["jordanian","yes",1,23],["international","yes",50,24],["international","no",90,25]] as const) test(`entry ${index}: admission remains ${price} JOD, independent of transit`,()=>{
  const r=run({visitorCategory,pricingEligibility:{residentInJordan:"no",temporaryPassportHolder:"no",arabNationality:"no",staysOvernightInJordan:overnight}},only("petra-monastery")); assert.equal(r.status,"success"); assert.equal(r.cost.verifiedSubtotalJOD,price); assert.equal(r.cost.lines.length,1);
});
test("entry 26: exact budget boundaries remain correct for 1/50/90",()=>{
  for(const [visitorCategory,overnight,price] of [["jordanian","yes",1],["international","yes",50],["international","no",90]] as const) {
    const changes={visitorCategory,pricingEligibility:{residentInJordan:"no" as const,temporaryPassportHolder:"no" as const,arabNationality:"no" as const,staysOvernightInJordan:overnight}};
    assert.equal(run({...changes,budgetJOD:price}).status,"success"); const low=run({...changes,budgetJOD:price-0.5}); assert.notEqual(low.status,"success"); assert.equal(low.failure?.primaryReason.code,"VERIFIED_BUDGET_EXCEEDED");
  }
});
test("entry 27: verified already-closed failure retains existing reason/action",()=>{
  const r=run({startTime:"18:00"}); assert.equal(r.failure?.primaryReason.code,"OUTSIDE_VERIFIED_OPENING_HOURS"); assert.ok(r.failure?.suggestedActions.includes("START_EARLIER"));
});
test("entry 28: no global feasibility/optimality claim",()=>{ const r=run({},only("petra-treasury")); assert.equal(buildJourneyReport(r,only("petra-treasury"))?.selection.globalOptimalityClaimed,false); assert.equal(run({availableMinutes:30},only("petra-treasury")).failure?.scope,"current-engine-attempt"); });
test("entry hard gate independently rejects missing, altered and free first-stop routes",()=>{
  const r=run({},only("petra-treasury")); assert.deepEqual(gate(r),[]);
  const missing=structuredClone(r); missing.stops[0].routeFromPrevious=null; assert.ok(gate(missing).some(i=>/missing route/.test(i)));
  const broken=structuredClone(r); broken.stops[0].routeFromPrevious!.connectionIds[0]="missing"; assert.ok(gate(broken).some(i=>/broken route segment/.test(i)));
  const free=structuredClone(r); free.stops[0].travelFromPreviousMinutes=0; assert.ok(gate(free).length>0);
  const wrongWait=structuredClone(r); wrongWait.entryWaitMinutes=6; assert.ok(gate(wrongWait).some(i=>/Entry opening wait/.test(i)));
});
test("entry early arrival waits at entry before travel; opening wait is counted once",()=>{
  const r=run({startTime:"06:00"},only("petra-treasury")); assert.equal(r.status,"success"); assert.equal(r.entryWaitMinutes,30); assert.equal(r.stops[0].arrivalTime.time,"06:51"); assert.equal(r.totalWaitMinutes,30); assert.equal(r.totalJourneyMinutes,81);
});

test("entry unresolved interior segment blocks deep access without inventing a duration", () => {
  const d=only("petra-treasury"); const c=d.connections.find(c=>c.fromPOIId==="petra-siq"&&c.toPOIId==="petra-treasury")!;
  c.travelMinutes={value:null,provenance:{confidence:"unknown",sourceName:"Unresolved test travel"}};
  const r=run({},d); assert.notEqual(r.status,"success"); assert.ok(r.diagnostics.unusableConnectionIds.includes(c.id)); assert.equal(r.entryAccess,null);
});
test("entry report rejects a supplied spatial view with unrelated entry/access", () => {
  const d=only("petra-treasury"),r=run({},d),v=spatial(r); v.entry!.access!.travelMinutes=0;
  assert.throws(()=>buildJourneyReport(r,d,v),/same generated journey entry access/);
});
