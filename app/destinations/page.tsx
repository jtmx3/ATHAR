import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { DestinationsIntro } from "@/components/destinations/destinations-intro";
import { DestinationGrid } from "@/components/destinations/destination-grid";
import { destinations } from "@/lib/destinations";

export const metadata: Metadata = {
  title: "Destinations",
  description:
    "Jordanian heritage destinations supported by ATHAR. Petra is the initial MVP pilot.",
};

export default function DestinationsPage() {
  return (
    <>
      <DestinationsIntro />
      <section aria-label="Destination list" className="py-16 sm:py-20">
        <Container>
          <DestinationGrid destinations={destinations} />
        </Container>
      </section>
    </>
  );
}
