import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageIntro } from "@/components/layout/page-intro";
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
      <PageIntro
        eyebrow="Destinations"
        title="Heritage destinations in Jordan"
        description="ATHAR is launching with Petra as its pilot destination. Additional destinations will be added in later stages."
      />
      <section aria-label="Destination list" className="py-16 sm:py-20">
        <Container>
          <DestinationGrid destinations={destinations} />
        </Container>
      </section>
    </>
  );
}
