"use client";

import { CircleCheckIcon, InfoIcon } from "lucide-react";
import { findDestinationPricing } from "@/lib/journey/data-access";
import { PLANNED_VISIT_DAYS } from "@/lib/journey/engine/cost";
import { eligibilityQuestionCopy } from "@/lib/journey/eligibility-questions";
import { AMBIGUOUS_ELIGIBILITY_MESSAGE } from "@/lib/journey/engine/cost-messaging";
import { eligibilityQuestionFlow, previewEntryPrice } from "@/lib/journey/pricing";
import {
  visitorCategories,
  type PricingEligibilityAnswers,
  type PricingEligibilityQuestionId,
  type VisitorCategory,
} from "@/types/journey";
import { useLocale } from "@/lib/i18n/locale-context";
import { t } from "@/lib/i18n/translations";

type PricingEligibilityQuestionsProps = {
  destination: string;
  visitorCategory: string;
  answers: PricingEligibilityAnswers;
  visitDate: string | null;
  onAnswer: (questionId: PricingEligibilityQuestionId, answer: "yes" | "no") => void;
};

const answerOptions = [
  { value: "yes", labelKey: "answerYes" },
  { value: "no", labelKey: "answerNo" },
] as const;

function isVisitorCategory(value: string): value is VisitorCategory {
  return visitorCategories.some((category) => category.value === value);
}

export function PricingEligibilityQuestions({
  destination,
  visitorCategory,
  answers,
  visitDate,
  onAnswer,
}: PricingEligibilityQuestionsProps) {
  const { locale } = useLocale();
  if (!isVisitorCategory(visitorCategory)) return null;
  const pricing = findDestinationPricing(destination as Parameters<typeof findDestinationPricing>[0]);
  const flow = eligibilityQuestionFlow(pricing, visitorCategory, answers);
  if (flow.questions.length === 0) return null;

  const preview = previewEntryPrice({
    pricing,
    visitorCategory,
    answers,
    visitDate,
    visitDays: PLANNED_VISIT_DAYS,
  });

  return (
    <section
      id="pricing-eligibility"
      tabIndex={-1}
      className="plan-eligibility"
      aria-labelledby="pricing-eligibility-title"
    >
      <h3 id="pricing-eligibility-title" className="plan-eligibility-heading">
        {t(locale, "planEligibilityHeading")}
      </h3>
      <p className="plan-eligibility-intro">
        {t(locale, "planEligibilityIntro")}
      </p>

      {flow.questions.map((questionId) => {
        const copy = eligibilityQuestionCopy[questionId];
        const questionTextId = `${questionId}-question`;
        const hintId = `${questionId}-hint`;
        return (
          <div key={questionId} className="plan-question">
            <div id={questionTextId} className="plan-question-text">
              {copy.question}
              {copy.hint ? (
                <span id={hintId} className="plan-question-hint">
                  {copy.hint}
                </span>
              ) : null}
            </div>
            <div
              className="plan-answer"
              role="radiogroup"
              aria-labelledby={questionTextId}
              aria-describedby={copy.hint ? hintId : undefined}
            >
              {answerOptions.map((option) => (
                <label key={option.value}>
                  <input
                    type="radio"
                    name={questionId}
                    value={option.value}
                    checked={answers[questionId] === option.value}
                    onChange={() => onAnswer(questionId, option.value)}
                  />
                  <span>{t(locale, option.labelKey)}</span>
                </label>
              ))}
            </div>
          </div>
        );
      })}

      <div aria-live="polite">
        {preview.status === "verified" ? (
          <p className="plan-notice verified">
            <CircleCheckIcon aria-hidden="true" />
            <span>
              Verified entry price for this visit: <strong>{preview.amountJOD} JOD</strong>
              {preview.eligibilityLabel ? ` (${preview.eligibilityLabel})` : null}.
            </span>
          </p>
        ) : preview.status === "ambiguous" ? (
          <p className="plan-notice">
            <InfoIcon aria-hidden="true" />
            {AMBIGUOUS_ELIGIBILITY_MESSAGE}
          </p>
        ) : preview.status === "needs-information" ? (
          <p className="plan-notice">
            <InfoIcon aria-hidden="true" />
            {"We can't confirm a verified entry price for these answers yet, so your journey won't include one."}
          </p>
        ) : null}
      </div>
    </section>
  );
}
