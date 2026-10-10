import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationDetail } from "@/components/destinations/destination-detail";
import { getAvailableDestinations, getDestination } from "@/lib/destinations";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAvailableDestinations().map((destination) => ({
    slug: destination.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const destination = getDestination(slug);
  if (!destination) return {};
  return {
    title: destination.name,
    description: `Plan a personalized heritage journey to ${destination.name} with ATHAR.`,
  };
}

export default async function DestinationPage({
  params,
}: PageProps<"/destinations/[slug]">) {
  const { slug } = await params;
  const destination = getDestination(slug);

  if (!destination || destination.status !== "pilot") notFound();

  return <DestinationDetail destination={destination} />;
}
