import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PageIntro } from "@/components/layout/page-intro";

export default function NotFound() {
  return (
    <PageIntro
      eyebrow="Not found"
      title="This page isn't available"
      description="The page may not exist, or the destination may not be supported yet."
    >
      <Link href="/destinations" className={buttonVariants({ size: "lg" })}>
        View destinations
      </Link>
    </PageIntro>
  );
}
