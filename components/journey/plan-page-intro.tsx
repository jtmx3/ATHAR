"use client";

import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

export function PlanPageIntro() {
  const { locale } = useLocale();
  return (
    <section className="plan-intro" aria-labelledby="plan-title">
      <div>
        <p className="plan-kicker">{t(locale, "planKicker")}</p>
        <h1 id="plan-title">
          {t(locale, "planTitleA")}
          <br />
          <em>{t(locale, "planTitleB")}</em>
        </h1>
      </div>
      <div className="plan-intro-side">
        <p>{t(locale, "planIntroBody")}</p>
        <p className="plan-photo-note">
          <span aria-hidden="true" />
          {t(locale, "planIntroNote")}
        </p>
      </div>
    </section>
  );
}
