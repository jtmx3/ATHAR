/**
 * Static content for the Home page product preview.
 *
 * Nothing here is produced by the Journey Engine. The example stops use the
 * names of places in the Petra pilot dataset, but their order is illustrative
 * only: no durations, prices, opening hours or confidence levels are shown.
 */

export const exampleStops = [
  { number: "01", name: "Siq", note: "The example journey begins here." },
  { number: "02", name: "Treasury", note: "A second stop in the example order." },
  {
    number: "03",
    name: "High Place of Sacrifice",
    note: "A third stop in the example order.",
  },
] as const;

/** Short labels for the compact route line in the flow strip. */
export const exampleRouteShort = ["Siq", "Treasury", "High Place"] as const;

/** The visit details the planner asks for (labels only, no sample values). */
export const visitInputs = [
  "Visit date",
  "Start time",
  "Available time",
  "Interests",
  "Budget (JOD)",
] as const;

export const confidenceCategories = [
  "Verified",
  "Estimated",
  "Demo",
  "Unknown",
] as const;

export const journeyViews = [
  {
    index: "01",
    symbol: "timeline",
    title: "Timeline",
    description:
      "Your stops in order, scheduled around your start time and available hours.",
  },
  {
    index: "02",
    symbol: "route",
    title: "Route",
    description: "The stops of your journey shown in order on a map of Petra.",
  },
  {
    index: "03",
    symbol: "heritage",
    title: "Heritage",
    description: "Cultural context for each stop, presented with its sources.",
  },
  {
    index: "04",
    symbol: "3d",
    title: "3D",
    description: "An exploratory 3D view of the Petra landmarks in your journey.",
  },
] as const;

/**
 * Mirrors the planner's available-time presets (in minutes) so the Home
 * hand-off pre-selects a matching option on /plan.
 */
export const availableTimeOptions = [
  { minutes: 120, label: "2 hours" },
  { minutes: 180, label: "3 hours" },
  { minutes: 240, label: "4 hours" },
  { minutes: 360, label: "6 hours" },
  { minutes: 480, label: "8 hours" },
] as const;
