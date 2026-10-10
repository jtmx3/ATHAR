import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { MainNav } from "@/components/layout/main-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { BrandMark } from "@/components/layout/brand-mark";
import { primaryCta } from "@/lib/site";

export function SiteHeader() {
  return (
    <header data-site-header="" className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/85">
      <Container className="flex h-16 items-center justify-between gap-6">
        <BrandMark />
        <div className="hidden items-center gap-8 md:flex">
          <MainNav />
          <Link href={primaryCta.href} className={buttonVariants()}>
            {primaryCta.label}
          </Link>
        </div>
        <MobileNav />
      </Container>
    </header>
  );
}
