# Petra official-data verification audit — 2026-10-05

This audit records the dataset before and after the official verification pass. All 14 POIs, 14 bidirectional connections, two trails, site access and admission rules were inspected. There are zero RouteGeometry records; every edge lacks a verified walking path. Existing uncommitted Journey Report and admission-repair work is preserved. No commit or asset processing was performed.

## Confidence counts

Counts are dataset fields, not the number of selected journey stops. V/E/D/U means VERIFIED / ESTIMATED / DEMO / UNKNOWN. Explicit inherited access is a separate fact and is never counted as independent stop hours.

| Category | Before V/E/D/U | After V/E/D/U |
|---|---|---|
| POI coordinates | 0/0/14/0 | 13/0/1/0 |
| Individual visit duration | 0/0/14/0 | 0/0/14/0 |
| Independent POI schedules (including absent schedules) | 7/0/0/7 | 11/0/0/3 |
| Explicit inherited-site access records | 0/0/0/0 | 2/0/0/0 |
| POI ticketing semantics | 0/0/0/14 | 0/0/0/14 |
| Story interpretation | 0/0/0/14 | 0/0/0/14 |
| Connection relationships | 9/0/5/0 | 9/0/5/0 |
| Connection travel minutes | 0/0/14/0 | 0/0/14/0 |
| Destination site schedule | 1/0/0/0 | 1/0/0/0 |
| Numeric trail distance | 1/0/0/1 | 1/0/0/1 |
| Numeric trail duration | 1/0/0/1 | 0/0/0/2 |
| Trail difficulty | 1/0/0/1 | 2/0/0/0 |
| Admission price records | 8/0/0/0 | 8/0/0/0 |
| Published trail duration strings (new field) | — | 2/0/0/0 |
| Official trail start / end (new fields, each) | — | 2/0/0/0 |

The three absent independent schedules comprise Street of Facades and Winged Lions (explicit inherited site access), and Museum (genuinely unresolved). Effective access evidence therefore covers 13 POIs, with Museum still unconfirmed. No DEMO → ESTIMATED changes were made: no defensible measured estimation method was established.

## Official source ledger

Source content, rather than domain reputation alone, was inspected on 2026-10-05. Pricing provenance intentionally retains its previously approved 2026-09-29 date and values.

| Actual source | Directly supported facts / limits |
|---|---|
| [Petra opening hours](https://visitpetra.jo/en/Openinghours) | Summer 2026-03-02–2026-10-01: 06:00–18:00. Winter 2026-10-02–2027-03-01: 06:30–17:00. Other dates remain unresolved. |
| [Djinn Blocks](https://visitpetra.jo/en/Location/98) | Daily 06:30–17:00; newly verified independent POI schedule. |
| [Obelisk Tomb](https://visitpetra.jo/en/Location/99) | Daily 06:30–17:00; newly verified independent schedule. |
| [High Place of Sacrifice](https://visitpetra.jo/en/Location/128) | Daily 06:30–17:00; newly verified independent schedule. |
| [Monastery](https://visitpetra.jo/en/Location/90) | Daily 06:30–17:00; newly verified independent schedule. |
| [Siq](https://visitpetra.jo/en/Location/25), [Treasury](https://visitpetra.jo/en/Location/2), [Theatre](https://visitpetra.jo/en/Location/8), [Royal Tombs](https://visitpetra.jo/en/Location/105), [Colonnaded Street](https://visitpetra.jo/en/Location/107), [Great Temple](https://visitpetra.jo/en/Location/110), [Qasr al-Bint](https://visitpetra.jo/en/Location/84) | Existing seven independent 06:30–17:00 schedules reverified; values unchanged. |
| [PDTRA Winged Lions](https://pdtra.gov.jo/EN/ListDetails/Historical_Location/1234/28) | Monument identity and architecture in Petra; no independent hours. Separate monument provenance, not a fabricated schedule. |
| [Petra Archaeological Park](https://www.visitpetra.jo/en/page/19/Petra-Archaeological-Park) | Archaeological park / ancient-city and PDTRA management context. Together with the exact official map point and site schedule, supports bounded outdoor site-access planning. This does not guarantee interior access or absence of on-site closures. |
| [Outer Siq area](https://www.visitpetra.jo/en/Location/104) | Area page publishes hours, but scope is not an unambiguous independent Street-of-Facades schedule. Not copied into that POI. Main Trail and official point support outdoor site access. |
| [Main Trail](https://www.visitpetra.jo/en/Trail/1) | The Main Trail; 3.9 km one way; published duration `1.30 - 1.45 Hours/Non-stop`; Easy; Wadi Musa/Petra Visitor Center → Petra/Qasr al Bint. Narrative sequence supports eight existing consecutive trail links, not exact segment minutes or path geometry. |
| [Al Dayr Trail 1](https://www.visitpetra.jo/en/Trail/22) | Qasr al-Bint stairway → Monastery; Easy/Moderate; published duration `1.30 - 1.45`; distance heading 2 km conflicts with approximate 1.6 km narrative. Exact conflicting claims retained; no reconciled numeric distance or assumed duration units. |
| [Official offline map page](https://www.visitpetra.jo/en/page/59/PETRA-Digital-Offline-Map) and [published KMZ](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) | Actual named WGS84 point coordinates for 13 canonical POIs. No single Royal Tombs cluster point: individual tomb pins are not silently aggregated. Published map-pin provenance does not assert survey accuracy or a walked route. |
| [Museum](https://www.visitpetra.jo/en/page/38/Petra-Museum) | Identity and link to official museum website; no operating schedule on retrieved page. Official museum visit-page access failed; stale search snippets / brochure seasons not adopted. Independent access remains unresolved. |
| [Petra fees](https://www.visitpetra.jo/en/Petrafees) | Existing approved entry categories and values rechecked; admission rules, eligibility precedence and approved cost repair remain unchanged. Optional services are not invented as planned charges. |

Downloaded official KMZ SHA-256: `2DD8EEB8388AC33057E5644C1FE82339D8A34BA8925AD145801F79E402992D6A`.
Coordinates were extracted from exact named Point placemarks (longitude, latitude), not geocoded, reverse-engineered from a decorative map or adjusted for aesthetics. Altitude is unused. The KML had an undeclared `xsi` schema prefix; only the local XML parser namespace context was repaired, not the downloaded archive. The published map is described as a prototype, so VERIFIED means faithful to the authority's published pin, not geodetic accuracy.

## All 14 POIs — before/after

Every POI retains an UNKNOWN ticketing model and UNKNOWN story. This is not a zero/free price and does not imply a missing separate charge. The approved admission repair does not fabricate monetary line items from unknown ticket coverage. All visit minutes below remain DEMO, unsupported as official dwell times.

| Canonical POI / name | Before lat,lon / confidence | After lat,lon / confidence | Visit minutes | Independent hours before → after | Explicit access basis | Coordinate source / checked |
|---|---|---|---|---|---|---|
| petra-museum / Petra Museum | 30.3222,35.4693 / demo | 30.3253391032753,35.4678280357667 / verified | 45 DEMO | UNKNOWN → UNKNOWN | Unresolved (Museum) | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-djinn-blocks / Djinn Blocks | 30.3229,35.4643 / demo | 30.3222380001785,35.4643530013462 / verified | 10 DEMO | UNKNOWN → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-obelisk-tomb / Obelisk Tomb | 30.3227,35.4622 / demo | 30.3214657657985,35.4633918991068 / verified | 10 DEMO | UNKNOWN → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-siq / Siq | 30.3224,35.4573 / demo | 30.3219559991625,35.4609320007185 / verified | 40 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-treasury / Treasury | 30.3222,35.4515 / demo | 30.3222490000755,35.4516890008512 / verified | 30 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-street-of-facades / Street of Facades | 30.3241,35.4488 / demo | 30.3228989999486,35.4498550006537 / verified | 15 DEMO | UNKNOWN → UNKNOWN | INHERITED_SITE_WINDOW | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-high-place-of-sacrifice / High Place of Sacrifice | 30.3203,35.4478 / demo | 30.3225630005258,35.4465839995834 / verified | 30 DEMO | UNKNOWN → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-theatre / Theatre | 30.3257,35.4474 / demo | 30.3247750002586,35.4471760004444 / verified | 20 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-royal-tombs / Royal Tombs | 30.3276,35.4497 / demo | 30.3276,35.4497 / demo | 45 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | ATHAR prototype; no official aggregate pin |
| petra-colonnaded-street / Colonnaded Street | 30.3289,35.4438 / demo | 30.3290319999295,35.4440400004866 / verified | 20 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-great-temple / Great Temple | 30.3283,35.4416 / demo | 30.3287126485737,35.442276059631 / verified | 30 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-temple-of-winged-lions / Temple of the Winged Lions | 30.3302,35.4419 / demo | 30.3303180652649,35.4425213868248 / verified | 15 DEMO | UNKNOWN → UNKNOWN | INHERITED_SITE_WINDOW | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-qasr-al-bint / Qasr al-Bint | 30.3292,35.4396 / demo | 30.3297363202952,35.4401910870512 / verified | 20 DEMO | 06:30–17:00 VERIFIED → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |
| petra-monastery / Monastery | 30.3387,35.4323 / demo | 30.3381679999481,35.4308999992739 / verified | 45 DEMO | UNKNOWN → 06:30–17:00 VERIFIED | Independent + site intersection | [Visit Petra — PETRA Digital Offline Map (published map pin)](https://www.visitpetra.jo/Maps/PETRADigitalMapAndroid.kmz) / 2026-10-05 |

### Per-POI opening / access provenance

- **Petra Museum**: unknown; Not yet sourced; ; checked . No POI-specific opening hours published in approved sources; site hours still apply.
- **Djinn Blocks**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://visitpetra.jo/en/Location/98; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Obelisk Tomb**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://visitpetra.jo/en/Location/99; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Siq**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://www.visitpetra.jo/en/Location/25; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Treasury**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://visitpetra.jo/en/Location/2; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Street of Facades**: unknown; Not yet sourced; ; checked . No POI-specific opening hours published in approved sources; site hours still apply.
  - Explicit inheritance: https://www.visitpetra.jo/en/Trail/1; checked 2026-10-05. Outdoor route area on the Main Trail; site access only, no independent Street of Facades schedule asserted.
- **High Place of Sacrifice**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://visitpetra.jo/en/Location/128; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Theatre**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://www.visitpetra.jo/en/Location/8; checked 2026-10-05. POI page publishes "06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Royal Tombs**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://www.visitpetra.jo/en/Location/105; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Colonnaded Street**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://www.visitpetra.jo/en/Location/107; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Great Temple**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://www.visitpetra.jo/en/Location/110; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Temple of the Winged Lions**: unknown; Not yet sourced; ; checked . No POI-specific opening hours published in approved sources; site hours still apply.
  - Explicit inheritance: https://visitpetra.jo/en/Openinghours; checked 2026-10-05. Site access bound for the outdoor monument identified by PDTRA and the official park map. No independent temple opening schedule or guaranteed interior access asserted.
  - Separate monument record: https://pdtra.gov.jo/EN/ListDetails/Historical_Location/1234/28; checked 2026-10-05. Confirms this Petra monument, not independent operating hours.
- **Qasr al-Bint**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://visitpetra.jo/en/Location/84; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.
- **Monastery**: verified; Visit Petra — Petra Development and Tourism Region Authority; https://visitpetra.jo/en/Location/90; checked 2026-10-05. POI page publishes "Daily 06:30–17:00" with no dates, so it applies to all dates until superseded.

## All 14 connections

All are bidirectional walking links with unchanged minutes. VERIFIED relationship means source-supported trail sequence, not exact time, geometry or proof that the generated personalized itinerary is an official trail. The five DEMO links remain unsupported prototype links (no cosmetic confidence upgrade). No RouteGeometry exists, and all 14 connections have UNKNOWN path geometry.

| Connection | Relationship before → after | Travel minutes / confidence | Source / checked |
|---|---|---|---|
| petra-museum ↔ petra-djinn-blocks | demo → demo | 10 / DEMO |  /  |
| petra-djinn-blocks ↔ petra-obelisk-tomb | verified → verified | 5 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-obelisk-tomb ↔ petra-siq | verified → verified | 5 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-siq ↔ petra-treasury | verified → verified | 5 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-treasury ↔ petra-street-of-facades | verified → verified | 10 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-street-of-facades ↔ petra-high-place-of-sacrifice | demo → demo | 45 / DEMO |  /  |
| petra-street-of-facades ↔ petra-theatre | verified → verified | 5 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-theatre ↔ petra-royal-tombs | demo → demo | 10 / DEMO |  /  |
| petra-theatre ↔ petra-colonnaded-street | verified → verified | 10 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-colonnaded-street ↔ petra-great-temple | verified → verified | 5 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-colonnaded-street ↔ petra-temple-of-winged-lions | demo → demo | 5 / DEMO |  /  |
| petra-great-temple ↔ petra-qasr-al-bint | verified → verified | 5 / DEMO | https://www.visitpetra.jo/en/Trail/1 / 2026-10-05 |
| petra-temple-of-winged-lions ↔ petra-qasr-al-bint | demo → demo | 5 / DEMO |  /  |
| petra-qasr-al-bint ↔ petra-monastery | verified → verified | 50 / DEMO | https://www.visitpetra.jo/en/Trail/22 / 2026-10-05 |

## Changes and remaining uncertainty

- UNKNOWN → VERIFIED independent hours: Djinn Blocks, Obelisk Tomb, High Place and Monastery, each from its own official Location page above.
- DEMO → VERIFIED coordinates: 13 exact named official KMZ points. Royal Tombs cluster remains DEMO; no fabricated aggregate coordinate.
- New explicit VERIFIED inherited-site access: Street of Facades and Winged Lions. Neither gains independent stop hours. Winged Lions identity is recorded separately from its access evidence.
- UNKNOWN → VERIFIED Main Trail distance 3.9 km and difficulty Easy; new trail published-duration, start/end fields carry their own source. Al Dayr distance is downgraded to unresolved due to conflicting 2 / approximately 1.6 km source claims. Al Dayr numeric 90–105 minute interpretation is removed as unsupported; both exact duration strings are preserved separately. No dwell / edge time changes follow from trail metadata.
- No DEMO → ESTIMATED upgrades. All 14 visit durations, all 14 travel minutes, five prototype relationships and Royal Tombs aggregate coordinate remain DEMO. No measured methodology was invented.
- Museum independent hours remain UNKNOWN; official map identity/proximity does not justify inherited park access. All 14 stories and all 14 POI ticketing models remain UNKNOWN. Missing path geometries are UNKNOWN. Dates outside the published site seasons remain UNKNOWN. Numeric duration notation and contradictory Al Dayr distance remain unresolved.

## Domain and visitor presentation

Optional POI `accessBasis` and separate `monumentProvenance` model site-bound outdoor planning honestly. Effective opening windows retain their existing intersection and closure rules; inherited status requires explicit sourced VERIFIED evidence, URL/date, absent independent schedule and a known site window. No independent schedule is fabricated. Unknown site dates and closures stay unknown/closed. Dataset validation rejects source-free verified coordinates, invalid inheritance and contradictory independent/inherited records.

Data quality reports count inherited site evidence separately from independent schedules. Operational summary recognizes explicit inheritance; unresolved Museum remains disclosed. The Journey Report remains a pure projection of the engine result. Default guidance explains walking/dwell assumptions, official trail relationship limits, site access and remaining location/story/opening uncertainty. Readable provenance stays in collapsed planning details, with source links and checked dates. Raw DEMO/UNKNOWN/VERIFIED enum dumps are absent from default report UI.

Timeline changed only its hours copy to share this access-basis formatting: independently recorded window, explicit inherited site window, or Museum site constraint with independent access unresolved. Timeline order, scheduling, route, Map/Stories/3D behavior and landmark registry are untouched. Map-shaped visualizations naturally reproject the newly sourced pins; these coordinates do not become walking geometry or real-world 3D alignment.

## Baseline and pricing regression

746 saved before/after scenarios: zero plan or cost changes. Compared result status, selected stops/order, visit/travel/wait/planned minutes, per-stop schedule, end time, diagnostics and failure. Access/confidence/provenance changes are deliberately reported separately, not hidden inside plan equality.

Required 2026-10-16 Jordanian / 08:00 / 480 / History + Architecture / 100 JOD: remains 12 stops, 300 visit + 85 travel + 0 wait = 385 planned; 95 unused. Stop order remains Winged Lions → Qasr → Great Temple → Colonnaded → Royal Tombs → Theatre → Street of Facades → Treasury → Siq → Obelisk → Djinn → Museum. Supported access count increases 7 → 11 of 12; Museum remains unconfirmed. Report now separates 9 independent verified schedules + 2 inherited site records + 1 unresolved schedule.

Required late case 2026-10-16 / 15:11 / Adventure + Architecture: remains Monastery only, 45 minutes, 15:11–15:56. Its access is now supported by independently verified hours.

Admission regression: Jordanian 1 JOD, accommodated international 50 JOD, non-accommodated international 90 JOD; entry counted once. Budget 20 fails against verified 50 / 90. Unknown monetary amounts are excluded from verified subtotal. All existing eight price records and eligibility configuration are byte-for-byte equivalent as data to the before snapshot; cost repair remains intact. No ranking, greedy selection, route algorithm, scheduling algorithm or budget redesign.

## Additional summer/winter edge checks

24 controlled seasonal cases: July 15 / October 16; 06:00, 08:00, 15:11, 17:00; History+Architecture, Adventure+Architecture, all five interests; Jordanian / 100 JOD / 480 minutes. Nine summer cases legitimately change; all 12 winter cases and three summer 08:00 cases preserve their plans. Four new independent monument windows restrict the broader summer site window. Every changed case is recorded below, including complete old/new schedule and route order. This is data correction, not an algorithm adjustment.

| Summer start / interests | Stops old → new | Visit old → new | Travel old → new | Wait old → new | Planned old → new | Failure old → new |
|---|---|---|---|---|---|---|
| 06:00 / history+architecture | 12 → 12 | 300 → 300 | 100 → 105 | 0 → 0 | 400 → 405 |  →  |
| 06:00 / adventure+architecture | 11 → 9 | 285 → 245 | 190 → 190 | 0 → 30 | 475 → 465 |  →  |
| 06:00 / history+architecture+adventure+photography+culture | 8 → 7 | 240 → 230 | 240 → 220 | 0 → 30 | 480 → 480 |  →  |
| 15:11 / history+architecture | 5 → 5 | 85 → 110 | 30 → 35 | 0 → 0 | 115 → 145 |  →  |
| 15:11 / adventure+architecture | 3 → 2 | 65 → 60 | 100 → 75 | 0 → 0 | 165 → 135 |  →  |
| 15:11 / history+architecture+adventure+photography+culture | 3 → 5 | 100 → 135 | 65 → 25 | 0 → 0 | 165 → 160 |  →  |
| 17:00 / history+architecture | 3 → 2 | 35 → 30 | 25 → 20 | 0 → 0 | 60 → 50 |  →  |
| 17:00 / adventure+architecture | 1 → 1 | 45 → 15 | 0 → 0 | 0 → 0 | 45 → 15 |  →  |
| 17:00 / history+architecture+adventure+photography+culture | 1 → 1 | 30 → 45 | 0 → 0 | 0 → 0 | 30 → 45 |  →  |

### 2026-07-15 / 06:00 / history+architecture

before: status success, planned 400, visit 300, travel 100, wait 0, failure

- petra-museum: 06:00–06:45; incoming travel 0 min, wait 0 min.
- petra-obelisk-tomb: 07:00–07:10; incoming travel 15 min, wait 0 min.
- petra-djinn-blocks: 07:15–07:25; incoming travel 5 min, wait 0 min.
- petra-siq: 07:35–08:15; incoming travel 10 min, wait 0 min.
- petra-treasury: 08:20–08:50; incoming travel 5 min, wait 0 min.
- petra-street-of-facades: 09:00–09:15; incoming travel 10 min, wait 0 min.
- petra-temple-of-winged-lions: 09:35–09:50; incoming travel 20 min, wait 0 min.
- petra-qasr-al-bint: 09:55–10:15; incoming travel 5 min, wait 0 min.
- petra-great-temple: 10:20–10:50; incoming travel 5 min, wait 0 min.
- petra-colonnaded-street: 10:55–11:15; incoming travel 5 min, wait 0 min.
- petra-theatre: 11:25–11:45; incoming travel 10 min, wait 0 min.
- petra-royal-tombs: 11:55–12:40; incoming travel 10 min, wait 0 min.

after: status success, planned 405, visit 300, travel 105, wait 0, failure

- petra-street-of-facades: 06:00–06:15; incoming travel 0 min, wait 0 min.
- petra-temple-of-winged-lions: 06:35–06:50; incoming travel 20 min, wait 0 min.
- petra-qasr-al-bint: 06:55–07:15; incoming travel 5 min, wait 0 min.
- petra-great-temple: 07:20–07:50; incoming travel 5 min, wait 0 min.
- petra-colonnaded-street: 07:55–08:15; incoming travel 5 min, wait 0 min.
- petra-royal-tombs: 08:35–09:20; incoming travel 20 min, wait 0 min.
- petra-theatre: 09:30–09:50; incoming travel 10 min, wait 0 min.
- petra-treasury: 10:05–10:35; incoming travel 15 min, wait 0 min.
- petra-siq: 10:40–11:20; incoming travel 5 min, wait 0 min.
- petra-obelisk-tomb: 11:25–11:35; incoming travel 5 min, wait 0 min.
- petra-djinn-blocks: 11:40–11:50; incoming travel 5 min, wait 0 min.
- petra-museum: 12:00–12:45; incoming travel 10 min, wait 0 min.

### 2026-07-15 / 06:00 / adventure+architecture

before: status success, planned 475, visit 285, travel 190, wait 0, failure

- petra-high-place-of-sacrifice: 06:00–06:30; incoming travel 0 min, wait 0 min.
- petra-djinn-blocks: 07:40–07:50; incoming travel 70 min, wait 0 min.
- petra-obelisk-tomb: 07:55–08:05; incoming travel 5 min, wait 0 min.
- petra-siq: 08:10–08:50; incoming travel 5 min, wait 0 min.
- petra-treasury: 08:55–09:25; incoming travel 5 min, wait 0 min.
- petra-street-of-facades: 09:35–09:50; incoming travel 10 min, wait 0 min.
- petra-royal-tombs: 10:05–10:50; incoming travel 15 min, wait 0 min.
- petra-theatre: 11:00–11:20; incoming travel 10 min, wait 0 min.
- petra-colonnaded-street: 11:30–11:50; incoming travel 10 min, wait 0 min.
- petra-qasr-al-bint: 12:00–12:20; incoming travel 10 min, wait 0 min.
- petra-monastery: 13:10–13:55; incoming travel 50 min, wait 0 min.

after: status success, planned 465, visit 245, travel 190, wait 30, failure

- petra-high-place-of-sacrifice: 06:30–07:00; incoming travel 0 min, wait 30 min.
- petra-street-of-facades: 07:45–08:00; incoming travel 45 min, wait 0 min.
- petra-djinn-blocks: 08:25–08:35; incoming travel 25 min, wait 0 min.
- petra-obelisk-tomb: 08:40–08:50; incoming travel 5 min, wait 0 min.
- petra-siq: 08:55–09:35; incoming travel 5 min, wait 0 min.
- petra-treasury: 09:40–10:10; incoming travel 5 min, wait 0 min.
- petra-royal-tombs: 10:35–11:20; incoming travel 25 min, wait 0 min.
- petra-theatre: 11:30–11:50; incoming travel 10 min, wait 0 min.
- petra-monastery: 13:00–13:45; incoming travel 70 min, wait 0 min.

### 2026-07-15 / 06:00 / history+architecture+adventure+photography+culture

before: status success, planned 480, visit 240, travel 240, wait 0, failure

- petra-high-place-of-sacrifice: 06:00–06:30; incoming travel 0 min, wait 0 min.
- petra-qasr-al-bint: 07:40–08:00; incoming travel 70 min, wait 0 min.
- petra-royal-tombs: 08:30–09:15; incoming travel 30 min, wait 0 min.
- petra-theatre: 09:25–09:45; incoming travel 10 min, wait 0 min.
- petra-treasury: 10:00–10:30; incoming travel 15 min, wait 0 min.
- petra-djinn-blocks: 10:45–10:55; incoming travel 15 min, wait 0 min.
- petra-siq: 11:05–11:45; incoming travel 10 min, wait 0 min.
- petra-monastery: 13:15–14:00; incoming travel 90 min, wait 0 min.

after: status success, planned 480, visit 230, travel 220, wait 30, failure

- petra-high-place-of-sacrifice: 06:30–07:00; incoming travel 0 min, wait 30 min.
- petra-qasr-al-bint: 08:10–08:30; incoming travel 70 min, wait 0 min.
- petra-royal-tombs: 09:00–09:45; incoming travel 30 min, wait 0 min.
- petra-theatre: 09:55–10:15; incoming travel 10 min, wait 0 min.
- petra-treasury: 10:30–11:00; incoming travel 15 min, wait 0 min.
- petra-siq: 11:05–11:45; incoming travel 5 min, wait 0 min.
- petra-monastery: 13:15–14:00; incoming travel 90 min, wait 0 min.

### 2026-07-15 / 15:11 / history+architecture

before: status success, planned 115, visit 85, travel 30, wait 0, failure

- petra-theatre: 15:11–15:31; incoming travel 0 min, wait 0 min.
- petra-street-of-facades: 15:36–15:51; incoming travel 5 min, wait 0 min.
- petra-treasury: 16:01–16:31; incoming travel 10 min, wait 0 min.
- petra-obelisk-tomb: 16:41–16:51; incoming travel 10 min, wait 0 min.
- petra-djinn-blocks: 16:56–17:06; incoming travel 5 min, wait 0 min.

after: status success, planned 145, visit 110, travel 35, wait 0, failure

- petra-street-of-facades: 15:11–15:26; incoming travel 0 min, wait 0 min.
- petra-treasury: 15:36–16:06; incoming travel 10 min, wait 0 min.
- petra-obelisk-tomb: 16:16–16:26; incoming travel 10 min, wait 0 min.
- petra-djinn-blocks: 16:31–16:41; incoming travel 5 min, wait 0 min.
- petra-museum: 16:51–17:36; incoming travel 10 min, wait 0 min.

### 2026-07-15 / 15:11 / adventure+architecture

before: status success, planned 165, visit 65, travel 100, wait 0, failure

- petra-djinn-blocks: 15:11–15:21; incoming travel 0 min, wait 0 min.
- petra-obelisk-tomb: 15:26–15:36; incoming travel 5 min, wait 0 min.
- petra-monastery: 17:11–17:56; incoming travel 95 min, wait 0 min.

after: status success, planned 135, visit 60, travel 75, wait 0, failure

- petra-monastery: 15:11–15:56; incoming travel 0 min, wait 0 min.
- petra-street-of-facades: 17:11–17:26; incoming travel 75 min, wait 0 min.

### 2026-07-15 / 15:11 / history+architecture+adventure+photography+culture

before: status success, planned 165, visit 100, travel 65, wait 0, failure

- petra-treasury: 15:11–15:41; incoming travel 0 min, wait 0 min.
- petra-siq: 15:46–16:26; incoming travel 5 min, wait 0 min.
- petra-high-place-of-sacrifice: 17:26–17:56; incoming travel 60 min, wait 0 min.

after: status success, planned 160, visit 135, travel 25, wait 0, failure

- petra-treasury: 15:11–15:41; incoming travel 0 min, wait 0 min.
- petra-siq: 15:46–16:26; incoming travel 5 min, wait 0 min.
- petra-obelisk-tomb: 16:31–16:41; incoming travel 5 min, wait 0 min.
- petra-djinn-blocks: 16:46–16:56; incoming travel 5 min, wait 0 min.
- petra-museum: 17:06–17:51; incoming travel 10 min, wait 0 min.

### 2026-07-15 / 17:00 / history+architecture

before: status success, planned 60, visit 35, travel 25, wait 0, failure

- petra-street-of-facades: 17:00–17:15; incoming travel 0 min, wait 0 min.
- petra-obelisk-tomb: 17:35–17:45; incoming travel 20 min, wait 0 min.
- petra-djinn-blocks: 17:50–18:00; incoming travel 5 min, wait 0 min.

after: status success, planned 50, visit 30, travel 20, wait 0, failure

- petra-temple-of-winged-lions: 17:00–17:15; incoming travel 0 min, wait 0 min.
- petra-street-of-facades: 17:35–17:50; incoming travel 20 min, wait 0 min.

### 2026-07-15 / 17:00 / adventure+architecture

before: status success, planned 45, visit 45, travel 0, wait 0, failure

- petra-monastery: 17:00–17:45; incoming travel 0 min, wait 0 min.

after: status success, planned 15, visit 15, travel 0, wait 0, failure

- petra-street-of-facades: 17:00–17:15; incoming travel 0 min, wait 0 min.

### 2026-07-15 / 17:00 / history+architecture+adventure+photography+culture

before: status success, planned 30, visit 30, travel 0, wait 0, failure

- petra-high-place-of-sacrifice: 17:00–17:30; incoming travel 0 min, wait 0 min.

after: status success, planned 45, visit 45, travel 0, wait 0, failure

- petra-museum: 17:00–17:45; incoming travel 0 min, wait 0 min.

## Validation and safety

- Focused official-verification + visitor-report UI tests: 28/28 pass (11 official data / 17 report UI).
- Full application tests: 210/210 pass; asset-pipeline regression tests: 26/26 pass; total 236/236, zero failures/skips.
- Full suite includes dataset/opening-hours, engine, pricing, Journey Report, Explainable Failure, spatial, Map, 3D, cinematic and pipeline tests. Tests A–N covered, including all six GLB integrity hashes.
- Typecheck pass; production build pass; lint zero errors / one unchanged pre-existing `KnownConfidence` unused-import warning in journey-3d-view-model.ts; git diff --check pass.
- Desktop 1440px and mobile 390px browser review: qualified cost, plain confidence guidance, collapsible readable provenance, Timeline access distinctions, Map selection and unchanged story placeholders checked. 3D reaches Ready to explore; stop selection and cinematic play/pause/resume/exit work. No new browser error/warning captured during the review. No horizontal overflow at 390px. Existing six GLBs and registry configuration remain untouched.
- No commit, push, merge or rebase. Prior uncommitted report/pricing work preserved. Exact final git status follows below.

## Exact final changed-file inventory / git status

```text
 M app/journey/page.tsx
 M components/journey/result/format.ts
 M components/journey/result/journey-result-view.tsx
 M components/journey/result/journey-timeline.tsx
 M lib/journey/engine/cost.ts
 M lib/journey/engine/data-quality.ts
 M lib/journey/engine/eligibility.ts
 M lib/journey/engine/engine.test.ts
 M lib/journey/engine/generate-journey.ts
 M lib/journey/engine/hard-gate.ts
 M lib/journey/engine/types.ts
 M lib/journey/operating-hours.ts
 M lib/journey/petra-data.ts
 M lib/journey/spatial/journey-map.test.ts
 M lib/journey/spatial/spatial.test.ts
 M lib/journey/types.ts
 M lib/journey/validation.test.ts
 M lib/journey/validation.ts
 M package.json
?? components/journey/result/journey-report-view.test.tsx
?? components/journey/result/journey-report-view.tsx
?? lib/journey/petra-official-map.ts
?? lib/journey/petra-verification.test.ts
?? lib/journey/report/
?? lib/journey/petra-verification.md
```
## Scope relative to the pre-existing uncommitted work

Pre-existing approved Journey Report / admission-repair changes were already present in app/journey/page.tsx, journey-result-view.tsx, engine/cost.ts, engine/engine.test.ts, engine/types.ts, journey/types.ts, package.json, the report-view component/tests and lib/journey/report/. They remain uncommitted and preserved.

This verification pass additionally changes the official dataset, source-pin mapping, explicit inherited-access types/evaluation, data-quality accounting, provenance projection/report wording, source validation and related fixtures. Timeline change is limited to truthful access-basis text. The new official audit/test files document and check those changes. Map and 3D test expectations reflect genuinely sourced coordinates; their production code and the asset registry remain unchanged.

### Full file inventory, including previously approved untracked report files

```text
 M app/journey/page.tsx
 M components/journey/result/format.ts
 M components/journey/result/journey-result-view.tsx
 M components/journey/result/journey-timeline.tsx
 M lib/journey/engine/cost.ts
 M lib/journey/engine/data-quality.ts
 M lib/journey/engine/eligibility.ts
 M lib/journey/engine/engine.test.ts
 M lib/journey/engine/generate-journey.ts
 M lib/journey/engine/hard-gate.ts
 M lib/journey/engine/types.ts
 M lib/journey/operating-hours.ts
 M lib/journey/petra-data.ts
 M lib/journey/spatial/journey-map.test.ts
 M lib/journey/spatial/spatial.test.ts
 M lib/journey/types.ts
 M lib/journey/validation.test.ts
 M lib/journey/validation.ts
 M package.json
?? components/journey/result/journey-report-view.test.tsx
?? components/journey/result/journey-report-view.tsx
?? lib/journey/petra-official-map.ts
?? lib/journey/petra-verification.md
?? lib/journey/petra-verification.test.ts
?? lib/journey/report/README.md
?? lib/journey/report/build-journey-report.ts
?? lib/journey/report/journey-report.test.ts
?? lib/journey/report/types.ts
```
