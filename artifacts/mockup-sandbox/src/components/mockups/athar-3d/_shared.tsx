import { useState } from "react";

/**
 * Canvas-only illustration shared across all three directions.
 * Not engine output, a recommendation, a geographic layout, or reconstruction.
 * No schedules, costs, historical interpretation, or source claims are supplied.
 */
export const illustrativeJourney = [
  { order: 1, id: "petra-siq", name: "Siq", representation: "Prototype marker" },
  { order: 2, id: "petra-treasury", name: "Treasury", representation: "Existing landmark asset" },
  { order: 3, id: "petra-theatre", name: "Theatre", representation: "Existing landmark asset" },
  { order: 4, id: "petra-great-temple", name: "Great Temple", representation: "Existing landmark asset" },
  { order: 5, id: "petra-qasr-al-bint", name: "Qasr al-Bint", representation: "Existing landmark asset" },
  { order: 6, id: "petra-royal-tombs", name: "Royal Tombs", representation: "Existing landmark asset" },
] as const;

export const entryName = "Petra Visitor Center";
export const illustrationDisclosure = "Illustrative journey · design study";
export const spatialDisclosure = "Conceptual 3D journey · order and relationships, not navigation";
export const sceneDisclosure = "Scene composition study — not a live 3D viewer";
export const numberLabel = (order: number) => String(order).padStart(2, "0");

/** Real panel structure extracted from production; the WebGL scene is a stub.
 * Its existing selection/playback/overview contracts inform the new designs.
 * This is kept off the board; the requested board contains only A/B/C states.
 */
export function ExtractedPanelBaseline() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  return <section aria-labelledby="journey-3d-heading" className="flex flex-col gap-4 border-t border-border pt-10">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><h2 id="journey-3d-heading">Explore journey in 3D</h2></div>
      <button type="button" onClick={() => setOpen(!open)}>{open ? "Close 3D view" : "Open 3D view"}</button>
    </div>
    {open ? <>
      <div className="flex flex-wrap items-center gap-2" aria-label="Journey playback controls">
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play Journey"}</button>
        <p role="status" className="text-sm text-muted-foreground">{playing ? "Journey overview" : "Ready to explore"}</p>
      </div>
      <div className="relative h-[26rem] overflow-hidden rounded-md border border-border bg-[#ead8bb] sm:h-[34rem]">
        <div className="flex size-full flex-col items-center justify-center gap-2 bg-[#ead8bb] p-6 text-center text-sm text-stone-700">{sceneDisclosure}</div>
        <button type="button" className="absolute right-3 top-3 z-30 shadow-md" onClick={() => setPlaying(false)}>View full journey</button>
      </div>
      <p>{spatialDisclosure}</p>
    </> : null}
  </section>;
}
