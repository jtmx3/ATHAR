"use client";

import { ExternalLinkIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import type { StopInterpretation } from "@/lib/journey/interpretation";

export function StopInterpretationSection({
  interpretation,
}: {
  interpretation: StopInterpretation | undefined;
}) {
  const { locale } = useLocale();

  if (!interpretation || interpretation.status === "unknown") {
    return (
      <p className="border-t border-border pt-3 text-sm italic text-muted-foreground">
        {t(locale, "jrUnknownInterpretation")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 border-t border-border pt-3" lang={interpretation.language}>
      <p className="text-sm font-semibold text-foreground">{interpretation.title}</p>
      <p className="text-sm leading-relaxed text-foreground/80">{interpretation.text}</p>
      <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
        {interpretation.sourceUrl ? (
          <a
            href={interpretation.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            {t(locale, "jrSourcePrefix")} {interpretation.sourceName}
            <ExternalLinkIcon aria-hidden="true" className="size-3" />
          </a>
        ) : (
          <span>{t(locale, "jrSourcePrefix")} {interpretation.sourceName}</span>
        )}
        {interpretation.confidence !== "verified" ? (
          <span>· {t(locale, interpretation.confidence === "estimated" ? "confEstimated" : "confDemo")}</span>
        ) : null}
      </p>
    </div>
  );
}
