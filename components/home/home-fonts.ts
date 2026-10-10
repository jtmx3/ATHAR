import { DM_Sans, Playfair_Display } from "next/font/google";

/**
 * Typefaces scoped to the Home page (C2 art direction).
 * The global app fonts (Inter / Cormorant Garamond) are defined in
 * app/layout.tsx and are intentionally left unchanged.
 */
export const homeDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const homeSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/**
 * The site header and footer render outside the Home tree, so the font
 * families are exposed as custom properties on <body> while Home is mounted.
 */
export const homeFontRules = `body:has([data-home-c2]){--home-display:${homeDisplay.style.fontFamily};--home-sans:${homeSans.style.fontFamily};}`;
