"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { mainNav, primaryCta, siteConfig } from "@/lib/site";
import { isActivePath } from "@/lib/navigation";
import { useLocale } from "@/lib/i18n/locale-context";
import { t, type UIStringKey } from "@/lib/i18n/translations";

const NAV_KEY: Record<string, UIStringKey> = {
  "/": "navHome",
  "/destinations": "navDestinations",
  "/hotels": "navHotels",
  "/restaurants": "navRestaurants",
  "/plan": "navPlan",
};

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { locale, dir } = useLocale();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="md:hidden"
            aria-label={t(locale, "openMenu")}
          />
        }
      >
        <MenuIcon className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side={dir === "rtl" ? "left" : "right"} className="w-[85%] bg-background sm:max-w-sm">
        <SheetHeader className="border-b border-border px-6 py-5 pe-14">
          <SheetTitle className="font-heading text-2xl font-semibold tracking-[0.18em]">
            {siteConfig.name}
          </SheetTitle>
          <SheetDescription>{t(locale, "siteNavigation")}</SheetDescription>
        </SheetHeader>
        <nav aria-label={t(locale, "siteNavigation")} className="px-6">
          <ul className="flex flex-col">
            {mainNav.map((item) => {
              const active = isActivePath(pathname, item.href);
              const labelKey = NAV_KEY[item.href];
              return (
                <li key={item.href} className="border-b border-border/70">
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-sm py-4 font-heading text-2xl transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                      active ? "text-primary" : "text-foreground hover:text-primary",
                    )}
                  >
                    {labelKey ? t(locale, labelKey) : item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto p-6">
          <Link
            href={primaryCta.href}
            onClick={close}
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            {t(locale, "navCta")}
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
