"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { BrandMark } from "@/components/layout/brand-mark";
import { LanguageSwitcher, useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import { primaryCta } from "@/lib/site";

export function SiteHeader() {
  const { locale } = useLocale();
  return (
    <header data-site-header="" className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/85">
      <Container className="flex h-16 items-center justify-between gap-4">
        <BrandMark />
        <div className="hidden items-center gap-6 md:flex">
          <MainNav />
          <LanguageSwitcher variant="site" />
          <Link href={primaryCta.href} className={buttonVariants()}>
            {t(locale, "navCta")}
          </Link>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher variant="site" />
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
