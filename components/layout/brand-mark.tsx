import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site";

export function BrandMark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-2.5 rotate-45 bg-primary transition-transform duration-300 group-hover:rotate-[135deg]"
      />
      <span className="font-heading text-2xl font-semibold tracking-[0.18em]">
        {siteConfig.name}
      </span>
      <span className="sr-only">— Home</span>
    </Link>
  );
}
