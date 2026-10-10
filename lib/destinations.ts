import type { Destination } from "@/types/destination";

/**
 * Destination registry. Summaries describe ATHAR's support status only —
 * destination facts will come from verified data sources in later stages.
 */
export const destinations: Destination[] = [
  {
    slug: "petra",
    name: "Petra",
    status: "pilot",
    summary:
      "The first destination ATHAR is being built around. Journey planning for Petra is in active development.",
  },
  {
    slug: "jerash",
    name: "Jerash",
    status: "coming-soon",
    summary: "Planned for a future stage of ATHAR.",
  },
  {
    slug: "wadi-rum",
    name: "Wadi Rum",
    status: "coming-soon",
    summary: "Planned for a future stage of ATHAR.",
  },
];

export function getDestination(slug: string): Destination | undefined {
  return destinations.find((destination) => destination.slug === slug);
}

export function getAvailableDestinations(): Destination[] {
  return destinations.filter((destination) => destination.status === "pilot");
}

export function destinationHref(destination: Destination): string {
  return `/destinations/${destination.slug}`;
}
