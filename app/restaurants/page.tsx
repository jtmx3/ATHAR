import type { Metadata } from "next";
import { PetraRestaurantsView } from "@/components/hospitality/petra-restaurants-view";

export const metadata: Metadata = {
  title: "Petra Restaurants",
  description:
    "Top-rated restaurants inside and around Petra (Wadi Musa) with verified ratings, cuisine types, and Google Maps links.",
};

export default function RestaurantsPage() {
  return <PetraRestaurantsView />;
}
