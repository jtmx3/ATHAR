import type { ComponentProps } from "react";
import { eligibilityQuestionCopy } from "./eligibility-copy";
import { visibleEligibilityQuestions, type PricingEligibilityAnswers, type PricingEligibilityQuestionId } from "./model";
import { ChoiceCard } from "./choice-card";

export function Button({ size: _size, ...props }: ComponentProps<"button"> & { size?: string }) {
  return <button {...props} className={`bg-primary text-primary-foreground px-6 py-3 rounded-md inline-flex items-center gap-3 ${props.className ?? ""}`} />;
}
export function StatusBadge({ status }: { status: string }) {
  return <span className="text-xs uppercase">{status === "pilot" ? "Pilot" : "Coming soon"}</span>;
}
export function useRouter() {
  return { push: (_url: string) => window.alert("Design prototype only. No journey has been generated.") };
}
export function PricingEligibilityQuestions({ visitorCategory, answers, onAnswer }: {
  destination: string; visitorCategory: string; answers: PricingEligibilityAnswers;
  visitDate: string | null; onAnswer: (id: PricingEligibilityQuestionId, answer: "yes" | "no") => void;
}) {
  const questions = visibleEligibilityQuestions(visitorCategory, answers);
  if (!questions.length) return null;
  return <div className="border-t border-border pt-6 flex flex-col gap-5">
    <h3>Entry price questions</h3>
    <p className="text-sm">A few yes/no answers match you to the correct official Petra entry price. We don’t ask for documents or personal details.</p>
    {questions.map(id => <fieldset key={id}>
      <legend>{eligibilityQuestionCopy[id].question}</legend>
      {eligibilityQuestionCopy[id].hint && <p className="text-sm">{eligibilityQuestionCopy[id].hint}</p>}
      <div className="grid grid-cols-2 gap-3 mt-3">{(["yes", "no"] as const).map(answer =>
        <ChoiceCard key={answer} type="radio" name={id} value={answer}
          label={answer === "yes" ? "Yes" : "No"} checked={answers[id] === answer}
          onChange={() => onAnswer(id, answer)} compact />)}</div>
    </fieldset>)}
    <p className="text-xs">Design preview · No entry prices calculated here.</p>
  </div>;
}
