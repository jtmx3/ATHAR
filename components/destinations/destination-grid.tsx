import { DestinationCard } from "@/components/destinations/destination-card";
import type { Destination } from "@/types/destination";

export function DestinationGrid({
  destinations,
}: {
  destinations: Destination[];
}) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {destinations.map((destination, index) => (
        <li key={destination.slug} className="h-full">
          <DestinationCard destination={destination} index={index} />
        </li>
      ))}
    </ul>
  );
}
