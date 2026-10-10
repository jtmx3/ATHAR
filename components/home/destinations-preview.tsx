import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { DestinationGrid } from "@/components/destinations/destination-grid";
import { destinations } from "@/lib/destinations";

export function DestinationsPreview() {
  return (
    <section aria-labelledby="destinations-heading" className="py-20 sm:py-24">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="destinations-heading"
            eyebrow="Destinations"
            title="Starting with Petra."
            description="ATHAR is being built for Jordan's archaeological and heritage destinations, beginning with a single pilot."
          />
          <Link
            href="/destinations"
            className="w-fit rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            View all destinations
          </Link>
        </div>
        <div className="mt-12">
          <DestinationGrid destinations={destinations} />
        </div>
      </Container>
    </section>
  );
}
