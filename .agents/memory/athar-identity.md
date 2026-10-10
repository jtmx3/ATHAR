---
name: ATHAR identity
description: User-supplied product identity and visual brand direction.
---

ATHAR is a personalized heritage journey platform for Jordan. Its Petra pilot transforms a visitor's date, start time, available time, interests and budget into an ordered personalized journey through Petra.

**Why:** The user supplied this product definition in the design brief.

**How to apply:** Ground ATHAR concepts in personalized heritage journeys, not generic tourism or SaaS dashboards.

The supplied brand direction is warm ivory, Petra sandstone, heritage ochre and charcoal, with elegant editorial serif typography paired with a clean modern sans serif. The desired feel is premium, cinematic, sophisticated and minimal.

**Why:** The user explicitly specified this shared brand direction.

**How to apply:** Maintain these cues across subsequent ATHAR design exploration unless the user requests a different direction.

The user has approved C2 — Competition Final for ATHAR Home. Use C2 as the visual source of truth for the planner so it feels like a seamless continuation; do not redesign Home when exploring the planner.

**Why:** The user explicitly confirmed C2 approval in the planner design brief.

**How to apply:** Preserve C2 identity across planner concepts. Planner design exploration stays on the canvas; implementation requires explicit approval of the selected concept. Home approval does not authorize planner, Journey Results or 3D changes.

The user strongly prefers A — Editorial Guided Planner. Its layout, typography, hierarchy, spacing, controls, content, photography placement, interactions and desktop/mobile structure are fixed during color refinement.

**Why:** The user explicitly said “DO NOT redesign it” and requested color-only duplicates while preserving the approved A.

**How to apply:** Refine palettes on new canvas-only copies, not the approved original. A planner preference is not permission to implement it in production.

The intended visual story is: YOUR VISIT → ATHAR JOURNEY ENGINE → YOUR PETRA JOURNEY → TIMELINE · ROUTE · HERITAGE · 3D → CONFIDENCE & SOURCES. Do not invent prices, events, walking times, historical facts or statistics; illustrative journey content must clearly remain SAMPLE / PROTOTYPE.

**Why:** The user specified this narrative and factual-integrity constraint for the Jordan 2076 competition demo.

**How to apply:** Separate illustrative journey design from real product outputs and verified information.

## Photography rights (Home)
Production may use only `public/images/petra-sandstone.png` until the user approves other photos. The sandbox `petra-siq.jpg` is a licensed iStock/Getty image (do not ship); `petra-valley.jpg` has no known provenance.
**Why:** the user's brief bans random external assets; rights are unclear for the sandbox photos.

## Journey Result design constraints
Journey Result concepts must belong to approved Home C2 — Competition Final and Planner A3 FINAL — Rose City Planner. The Petra MVP is entry-aware: begin at Petra Visitor Center, then show unnumbered entry/access transit before the first numbered visit. A traversed place such as the Siq is not automatically a selected visit stop.

**Why:** The user explicitly defined the supported entry and the transit-versus-visit distinction in the Journey Result exploration brief.

**How to apply:** Preserve the distinction in timeline, spatial, mobile and future 3D designs. All views represent the same journey. Never imply teleportation to stop 01 or treat transit as an attraction visit.

Exploratory content must say “ILLUSTRATIVE JOURNEY”; place names are visual examples, not an itinerary recommendation or engine output. Do not invent schedules, durations, prices, history, geographic accuracy, failure reasons or confidence percentages. Use Verified, Estimated, Demo and Unknown, with progressive disclosure of uncertainty and sources.

**Why:** The user specified data honesty as a core product requirement, not optional design copy.

**How to apply:** Leave unavailable values unspecified and conceptual routes explicitly non-geographic. Design approval precedes any production integration; Journey Result exploration does not authorize actual 3D scene work.

The user selected Concept B — The Petra Route as the final visual direction for Journey Result and visually approved B FINAL's overall direction, typography, colors, route language, entry/transit distinction, selected-stop treatment and 3D integration. Preserve these; refine clarity, not the design.

**Why:** The user chose B for its “simplicity, clarity, strong route-first hierarchy, generous whitespace, premium editorial feeling, immediate understanding of the visitor journey.”

**How to apply:** B FINAL must preserve those qualities. One clearly dominant route should lead, with only small secondary progression indicators. The hierarchy is journey identity → current/next → route → selected stop context → heritage/3D → summary → planning details/sources. The goal is not more UI. Visual approval is not approval to implement; production and actual 3D work still require explicit approval.

## 3D experience identity
ATHAR 3D is a spatial visualization of the same personalized journey: same entry, order and selected visits. It is not a generic model viewer, game, separate virtual museum or archaeological reconstruction. Opening, landmark focus, route overview and mobile must all preserve that identity.

**Why:** The user defined this as the product contract for the 3D experience after the approved C2 → A3 FINAL → B FINAL flow.

**How to apply:** Keep the entry and access/transit unnumbered, number only selected visits, and make current/previous/next/remaining progression understandable. State that spatial order and relationships are conceptual, not GPS, verified terrain, exact walking geometry or distances. Existing-asset and fallback presentation must remain distinguishable. Design exploration does not authorize production 3D changes.

The user selected B — The 3D Journey Path as the final 3D visual direction because the journey remains the hero while Petra's landmarks create the visual impact. Refine the existing B composition rather than generating new concepts. The simplified canvas drawings are design placeholders only: future production must retain the six existing real GLBs wherever supported, not replace them with illustrations, silhouettes, icons, generic architecture or generated models.

**Why:** The user explicitly selected B and made preservation of the six real GLBs a critical requirement in the final-refinement brief.

**How to apply:** Keep the continuous route as the visual spine, maintain the connection to B FINAL Journey Result, and clearly separate selected journey visits from available asset count. Final design review still precedes production implementation.
