"use client";

import { CircleCheckIcon, InfoIcon } from "lucide-react";
import { formatJodPriceInCurrency } from "@/lib/currency/currencies";
import { useCurrency } from "@/lib/currency/currency-context";
import { findDestinationPricing } from "@/lib/journey/data-access";
import { eligibilityQuestionFlow } from "@/lib/journey/pricing";
import {
  getLocalizedEligibilityClassLabel,
  resolveVisitorEntryTicketJod,
} from "@/lib/journey/ticket-pricing";
import {
  visitorCategories,
  type PricingEligibilityAnswers,
  type PricingEligibilityQuestionId,
  type VisitorCategory,
} from "@/types/journey";
import { useLocale } from "@/lib/i18n/locale-context";
import { t, type UIStringKey } from "@/lib/i18n/translations";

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

const QUESTION_KEY: Record<PricingEligibilityQuestionId, UIStringKey> = {
  residentInJordan: "eligQ_residentInJordan",
  temporaryPassportHolder: "eligQ_temporaryPassportHolder",
  arabNationality: "eligQ_arabNationality",
  staysOvernightInJordan: "eligQ_staysOvernightInJordan",
};

const HINT_KEY: Partial<Record<PricingEligibilityQuestionId, UIStringKey>> = {
  residentInJordan: "eligHint_residentInJordan",
  staysOvernightInJordan: "eligHint_staysOvernightInJordan",
};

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
  const { currency } = useCurrency();
  if (!isVisitorCategory(visitorCategory)) return null;

  const pricing = findDestinationPricing(destination as Parameters<typeof findDestinationPricing>[0]);
  const flow = eligibilityQuestionFlow(pricing, visitorCategory, answers);
  const ticket = resolveVisitorEntryTicketJod({
    destination,
    visitorCategory,
    answers,
    visitDate,
  });

  if (flow.questions.length === 0 && ticket.status !== "verified") return null;

  return (
    <section
      id="pricing-eligibility"
      tabIndex={-1}
      className="plan-eligibility"
      aria-labelledby="pricing-eligibility-title"
    >
      {flow.questions.length > 0 ? (
        <>
          <h3 id="pricing-eligibility-title" className="plan-eligibility-heading">
            {t(locale, "planEligibilityHeading")}
          </h3>
          <p className="plan-eligibility-intro">
            {t(locale, "planEligibilityIntro")}
          </p>

          {flow.questions.map((questionId) => {
            const questionTextId = `${questionId}-question`;
            const hintId = `${questionId}-hint`;
            const hintKey = HINT_KEY[questionId];
            return (
              <div key={questionId} className="plan-question">
                <div id={questionTextId} className="plan-question-text">
                  {t(locale, QUESTION_KEY[questionId])}
                  {hintKey ? (
                    <span id={hintId} className="plan-question-hint">
                      {t(locale, hintKey)}
                    </span>
                  ) : null}
                </div>
                <div
                  className="plan-answer"
                  role="radiogroup"
                  aria-labelledby={questionTextId}
                  aria-describedby={hintKey ? hintId : undefined}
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
        </>
      ) : (
        <h3 id="pricing-eligibility-title" className="sr-only">
          {t(locale, "planVerifiedTicketPrefix")}
        </h3>
      )}

      <div aria-live="polite">
        {ticket.status === "verified" ? (
          <div className="plan-notice verified">
            <CircleCheckIcon aria-hidden="true" />
            <div>
              <span>
                {t(locale, "planVerifiedTicketPrefix")}{" "}
                <strong dir={currency === "JOD" ? undefined : "ltr"}>
                  {formatJodPriceInCurrency(ticket.amountJOD, currency, locale)}
                </strong>
                {ticket.eligibilityLabel
                  ? ` (${getLocalizedEligibilityClassLabel(ticket.eligibilityId, ticket.eligibilityLabel, locale)})`
                  : null}
                .
              </span>
              <small className="plan-notice-sub">{t(locale, "planTicketChildrenFree")}</small>
            </div>
          </div>
        ) : ticket.status === "ambiguous" ? (
          <p className="plan-notice">
            <InfoIcon aria-hidden="true" />
            <span>{t(locale, "planAmbiguousTicketNotice")}</span>
          </p>
        ) : ticket.status === "needs-information" ? (
          <p className="plan-notice">
            <InfoIcon aria-hidden="true" />
            <span>{t(locale, "planNeedsInfoTicketNotice")}</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
