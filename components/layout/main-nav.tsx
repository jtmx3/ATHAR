"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { mainNav } from "@/lib/site";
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

export function MainNav() {
  const pathname = usePathname();
  const { locale } = useLocale();

  return (
    <nav aria-label={t(locale, "siteNavigation")}>
      <ul className="flex items-center gap-7">
        {mainNav.map((item) => {
          const active = isActivePath(pathname, item.href);
          const labelKey = NAV_KEY[item.href];
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-sm py-1 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-primary after:transition-transform after:duration-300",
                  active
                    ? "text-foreground after:scale-x-100"
                    : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-100",
                )}
              >
                {labelKey ? t(locale, labelKey) : item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
