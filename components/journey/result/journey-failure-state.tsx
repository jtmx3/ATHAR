"use client";

import Link from "next/link";
import { ArrowRightIcon, PencilIcon } from "lucide-react";
import { formatJodPriceInCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";
import { preferencesToSearchParams } from "@/lib/journey-preferences";
import { presentJourneyFailure } from "@/lib/journey/engine/failure-presentation";
import type { JourneyResult } from "@/lib/journey/engine/types";

export function JourneyFailureState({
  result,
}: {
  result: Extract<JourneyResult, { failure: object }>;
}) {
  const { locale } = useLocale();
  const { currency } = useCurrency();
  const { primary, additional, actions } = presentJourneyFailure(result.failure);
  const editHref = `/plan?${preferencesToSearchParams(result.requestedPreferences)}`;

  const isBudgetFailure = result.failure.primaryReason.code === "VERIFIED_BUDGET_EXCEEDED";
  const budgetEvidence = isBudgetFailure ? result.failure.primaryReason.evidence : null;
  const shortfallJod =
    budgetEvidence && "minimumVerifiedRequiredCostJOD" in budgetEvidence
      ? Number(
          Math.max(
            0,
            budgetEvidence.minimumVerifiedRequiredCostJOD - budgetEvidence.visitorBudgetJOD,
          ).toFixed(2),
        )
      : null;
  const amountDir = currency === "JOD" ? undefined : "ltr";

  const eyebrow =
    locale === "ar"
      ? "الرحلة تحتاج تعديلاً"
      : locale === "fr"
        ? "Parcours à ajuster"
        : "JOURNEY NEEDS ADJUSTMENT";

  const heading = isBudgetFailure ? t(locale, "budgetBelowTicketTitle") : primary.heading;
  const explanation = isBudgetFailure ? t(locale, "budgetAdjustHint") : primary.explanation;

  const evidenceItems =
    isBudgetFailure && budgetEvidence && "minimumVerifiedRequiredCostJOD" in budgetEvidence
      ? [
          {
            label: t(locale, "budgetShortfallEntered"),
            value: (
              <span dir={amountDir}>
                {formatJodPriceInCurrency(budgetEvidence.visitorBudgetJOD, currency, locale)}
              </span>
            ),
          },
          {
            label: t(locale, "budgetShortfallRequired"),
            value: (
              <span dir={amountDir}>
                {formatJodPriceInCurrency(
                  budgetEvidence.minimumVerifiedRequiredCostJOD,
                  currency,
                  locale,
                )}
              </span>
            ),
          },
          ...(shortfallJod !== null
            ? [
                {
                  label: t(locale, "budgetShortfallDiff"),
                  value: (
                    <span dir={amountDir}>
                      {formatJodPriceInCurrency(shortfallJod, currency, locale)}
                    </span>
                  ),
                },
              ]
            : []),
        ]
      : primary.evidence.map((item) => ({ label: item.label, value: item.value }));

  const tryTitle =
    locale === "ar" ? "ما يمكنك تجربته" : locale === "fr" ? "Que faire ?" : "What you can try";
  const editTitle =
    locale === "ar"
      ? "تعديل التفضيلات"
      : locale === "fr"
        ? "Modifier les préférences"
        : "Edit preferences";
  const editDesc =
    locale === "ar"
      ? "سيتم نقل جميع اختياراتك الحالية (بما فيها فئة الزائر والميزانية) مباشرةً إلى المخطّط."
      : locale === "fr"
        ? "Vos choix actuels, y compris la catégorie de visiteur et le budget, sont conservés."
        : "Your current preferences, including visitor and pricing answers, are carried back to the planner.";
  const scopeNote =
    locale === "ar"
      ? "هذا يوضح محاولة التخطيط الحالية فقط ولا يعني استحالة زيارة البترا."
      : locale === "fr"
        ? "Ceci concerne uniquement la tentative actuelle et n'exclut pas un autre parcours à Pétra."
        : "This explains the current planning attempt only. It does not mean no Petra journey is possible.";

  const localizedActions = isBudgetFailure
    ? locale === "ar"
      ? [
          "ارفع الميزانية لتغطية سعر التذاكر الرسمية لرحلتك.",
          "عدّل تاريخ الزيارة أو فئة الزائر إذا كنت مؤهلاً لخصم الإقامة أو الجنسية.",
        ]
      : locale === "fr"
        ? [
            "Augmentez le budget pour couvrir les billets officiels.",
            "Vérifiez votre catégorie de visiteur ou date de visite.",
          ]
        : actions
    : actions;

  return (
    <section aria-labelledby="journey-failure-heading" className="jr-failure">
      <div className="jr-failure-main">
        <div className="jr-failure-copy">
          <p className="jr-eyebrow">{eyebrow}</p>
          <h2 id="journey-failure-heading">{heading}</h2>
          <p className="jr-failure-explanation">{explanation}</p>
          {evidenceItems.length ? (
            <dl className="jr-failure-evidence">
              {evidenceItems.map((item, index) => (
                <div key={`${item.label}-${index}`}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="jr-failure-motif" aria-hidden="true">
          <small>
            {locale === "ar"
              ? "رحلتك لا تزال قابلة للتشكيل"
              : locale === "fr"
                ? "Un parcours à façonner"
                : "A journey, still to be shaped"}
          </small>
          <svg viewBox="0 0 420 130" preserveAspectRatio="none">
            <path d="M8 99 C80 94 92 35 164 42 S239 111 304 75 S355 19 412 28" />
            <circle cx="8" cy="99" r="5" />
            <circle cx="164" cy="42" r="5" />
          </svg>
          <p>
            {locale === "ar"
              ? "خط زخرفي توضيحي"
              : locale === "fr"
                ? "Tracé décoratif"
                : "Decorative linework · not a map, route or cause"}
          </p>
        </div>
      </div>
      {additional.length ? (
        <div className="jr-failure-block">
          <h3>
            {locale === "ar"
              ? "قيود أخرى واجهتها أثر"
              : locale === "fr"
                ? "Autres contraintes rencontrées"
                : "Other constraints ATHAR encountered"}
          </h3>
          <ul>
            {additional.map((reason) => (
              <li key={reason.heading}>
                {reason.heading}{" "}
                {reason.evidence.map((item) => `${item.label}: ${item.value}`).join(". ")}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {localizedActions.length ? (
        <div className="jr-failure-block">
          <h3>{tryTitle}</h3>
          <ol className="jr-failure-actions">
            {localizedActions.map((action, index) => (
              <li key={action}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                {action}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <div className="jr-failure-edit">
        <div>
          <h3>{editTitle}</h3>
          <p>{editDesc}</p>
        </div>
        <Link href={editHref} className="jr-edit-link jr-edit-link--primary">
          <PencilIcon aria-hidden="true" />
          {t(locale, "jrEditPreferences")}
          <ArrowRightIcon className="icon-directional" aria-hidden="true" />
        </Link>
      </div>
      {result.failure.scope === "current-engine-attempt" ? (
        <p className="jr-failure-scope">{scopeNote}</p>
      ) : null}
    </section>
  );
}
