"use client";

import Link from "next/link";
import { Container } from "@/components/layout/container";
import { BrandMark } from "@/components/layout/brand-mark";
import { mainNav } from "@/lib/site";
import { destinations, destinationHref } from "@/lib/destinations";
import { useLocale } from "@/lib/i18n/locale-context";
import { getLocalizedDestinationName, t, type UIStringKey } from "@/lib/i18n/translations";

const NAV_KEY: Record<string, UIStringKey> = {
  "/": "navHome",
  "/destinations": "navDestinations",
  "/hotels": "navHotels",
  "/restaurants": "navRestaurants",
  "/plan": "navPlan",
};

export function SiteFooter() {
  const { locale } = useLocale();
  const available = destinations.filter((d) => d.status === "pilot");

  return (
    <footer data-site-footer="" className="border-t border-border bg-surface">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <BrandMark />
          <p className="font-heading text-xl leading-snug text-foreground/85">
            {t(locale, "footerTagline")}
          </p>
        </div>

        <nav aria-label={t(locale, "footerExplore")}>
          <h2 className="font-sans text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {t(locale, "footerExplore")}
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            {mainNav.map((item) => {
              const labelKey = NAV_KEY[item.href];
              return (
                <li key={item.href}>
                  <FooterLink href={item.href}>
                    {labelKey ? t(locale, labelKey) : item.label}
                  </FooterLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {t(locale, "footerDestinations")}
          </h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm">
            {available.map((destination) => (
              <li key={destination.slug}>
                <FooterLink href={destinationHref(destination)}>
                  {getLocalizedDestinationName(locale, destination.slug, destination.name)}
                </FooterLink>
              </li>
            ))}
            <li>
              <FooterLink href="/destinations">{t(locale, "footerAllDestinations")}</FooterLink>
            </li>
          </ul>
        </div>
      </Container>
      <Container className="border-t border-border/70 py-6">
        <p className="text-xs text-muted-foreground">
          {t(locale, "footerDisclaimer")}
        </p>
      </Container>
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="rounded-sm text-foreground/80 transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {children}
    </Link>
  );
}
