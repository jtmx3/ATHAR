"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { DevelopmentNotice } from "@/components/ui/development-notice";
import { Container } from "@/components/layout/container";
import { PageIntro } from "@/components/layout/page-intro";
import { useLocale } from "@/lib/i18n/locale-context";
import { getLocalizedDestinationName, getLocalizedDestinationSummary, t, type UIStringKey } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";
import type { Destination } from "@/types/destination";

const plannedSections: readonly { id: string; titleKey: UIStringKey; descKey: UIStringKey }[] = [
  { id: "overview", titleKey: "destSecOverviewTitle", descKey: "destSecOverviewDesc" },
  { id: "places", titleKey: "destSecPlacesTitle", descKey: "destSecPlacesDesc" },
  { id: "visitor-information", titleKey: "destSecVisitorTitle", descKey: "destSecVisitorDesc" },
  { id: "stories", titleKey: "destSecStoriesTitle", descKey: "destSecStoriesDesc" },
];

export function DestinationDetail({ destination }: { destination: Destination }) {
  const { locale } = useLocale();
  const name = getLocalizedDestinationName(locale, destination.slug, destination.name);
  const summary = getLocalizedDestinationSummary(locale, destination.slug, destination.summary);

  return (
    <>
      <PageIntro
        eyebrow={t(locale, "destSingleEyebrow")}
        title={name}
        description={summary}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <StatusBadge status={destination.status} />
          <Link
            href="/plan"
            className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-fit")}
          >
            {t(locale, "planJourneyTo")} {name}
            <ArrowRightIcon className="icon-directional" aria-hidden="true" />
          </Link>
        </div>
      </PageIntro>

      <section aria-labelledby="destination-sections-heading" className="py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          <DevelopmentNotice title={t(locale, "destPrepTitle")}>
            {t(locale, "destPrepBody")}
          </DevelopmentNotice>

          <h2 id="destination-sections-heading" className="sr-only">
            {t(locale, "destInPreparation")}
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2">
            {plannedSections.map((section) => (
              <li key={section.id} className="flex flex-col gap-2 bg-background p-6 sm:p-8">
                <h3 className="font-heading text-2xl font-semibold">{t(locale, section.titleKey)}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t(locale, section.descKey)}
                </p>
                <p className="mt-3 text-xs font-medium tracking-[0.14em] text-muted-foreground/80 uppercase">
                  {t(locale, "destInPreparation")}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
