"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PageIntro } from "@/components/layout/page-intro";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

export default function NotFound() {
  const { locale } = useLocale();
  return (
    <PageIntro
      eyebrow={t(locale, "notFoundEyebrow")}
      title={t(locale, "notFoundTitle")}
      description={t(locale, "notFoundDesc")}
    >
      <Link href="/destinations" className={buttonVariants({ size: "lg" })}>
        {t(locale, "notFoundCta")}
      </Link>
    </PageIntro>
  );
}
