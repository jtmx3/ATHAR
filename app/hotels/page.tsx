import type { Metadata } from "next";
import { PetraHotelsView } from "@/components/hospitality/petra-hotels-view";

export const metadata: Metadata = {
  title: "Petra Hotels",
  description:
    "Verified hotels in and around Petra with real online guest ratings, indicative nightly prices, sorting by rating or proximity, and Google Maps links.",
};

export default function HotelsPage() {
  return <PetraHotelsView />;
}
