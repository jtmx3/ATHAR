import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { DevelopmentNotice } from "@/components/ui/development-notice";
import { Container } from "@/components/layout/container";
import { PageIntro } from "@/components/layout/page-intro";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types/destination";

/**
 * Sections this page will eventually render. Content is intentionally empty
 * until it can be supplied from verified destination data.
 */
const plannedSections = [
  {
    id: "overview",
    title: "Overview",
    description: "An introduction to the destination and its heritage context.",
  },
  {
    id: "places",
    title: "Heritage places",
    description: "The places within the destination that a journey can include.",
  },
  {
    id: "visitor-information",
    title: "Visitor information",
    description:
      "Practical details such as access and opening information, shown with their source and confidence.",
  },
  {
    id: "stories",
    title: "Cultural stories",
    description: "Narratives that give context to the places along a journey.",
  },
];

export function DestinationDetail({ destination }: { destination: Destination }) {
  return (
    <>
      <PageIntro
        eyebrow="Destination"
        title={destination.name}
        description={destination.summary}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <StatusBadge status={destination.status} />
          <Link
            href="/plan"
            className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-fit")}
          >
            Plan a journey to {destination.name}
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </div>
      </PageIntro>

      <section aria-labelledby="destination-sections-heading" className="py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <DevelopmentNotice title="Destination content is in preparation">
            Information about {destination.name} will be published here once it
            has been gathered from reliable sources. Nothing on this page should
            be read as verified visitor information yet.
          </DevelopmentNotice>

          <h2 id="destination-sections-heading" className="sr-only">
            Planned sections
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
            {plannedSections.map((section) => (
              <li key={section.id} className="flex flex-col gap-2 bg-background p-6 sm:p-8">
                <h3 className="font-heading text-2xl font-semibold">{section.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {section.description}
                </p>
                <p className="mt-3 text-xs font-medium tracking-[0.14em] text-muted-foreground/80 uppercase">
                  In preparation
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
