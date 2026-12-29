export const siteConfig = {
  name: "ATHAR",
  tagline: "Heritage information shaped into a journey you can follow.",
  description:
    "ATHAR turns heritage destination information and your visit preferences into a personalized journey you can follow, understand and experience. Petra is the initial pilot.",
} as const;

export type NavItem = {
  label: string;
  href: string;
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Hotels", href: "/hotels" },
  { label: "Restaurants", href: "/restaurants" },
  { label: "Plan a Journey", href: "/plan" },
];

export const primaryCta: NavItem = { label: "Plan My Journey", href: "/plan" };
