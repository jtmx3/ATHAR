"use client";

import { PageIntro } from "@/components/layout/page-intro";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

export function DestinationsIntro() {
  const { locale } = useLocale();
  return (
    <PageIntro
      eyebrow={t(locale, "destEyebrow")}
      title={t(locale, "destPageTitle")}
      description={t(locale, "destPageDesc")}
    />
  );
}
