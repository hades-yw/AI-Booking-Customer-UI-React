import { ClipboardList } from "lucide-react";
import { formatCurrency } from "../../lib/style";
import type { BookingAnswerInput, BookingQuestion, QuestionChoice } from "../../types";

interface QuestionsFormProps {
  questions: BookingQuestion[];
  answers: BookingAnswerInput[];
  onChange: (answers: BookingAnswerInput[]) => void;
}

function choiceHint(choice: QuestionChoice): string {
  const parts: string[] = [];
  if (choice.priceAdjustment) parts.push(`${choice.priceAdjustment > 0 ? "+" : "-"}${formatCurrency(Math.abs(choice.priceAdjustment))}`);
  if (choice.priceAdjustmentPct) parts.push(`${choice.priceAdjustmentPct > 0 ? "+" : "-"}${Math.abs(choice.priceAdjustmentPct)}%`);
  if (choice.durationAdjustmentMinutes) {
    parts.push(`${choice.durationAdjustmentMinutes > 0 ? "+" : "-"}${Math.abs(choice.durationAdjustmentMinutes)} min`);
  }
  return parts.join(" · ");
}

export function QuestionsForm({ questions, answers, onChange }: QuestionsFormProps) {
  const setAnswer = (next: BookingAnswerInput) => {
    onChange([...answers.filter((a) => a.questionId !== next.questionId), next]);
  };

  return (
    <div>
      <p className="mb-3 flex items-center gap-1.5 text-[13px] font-bold text-ink-900">
        <ClipboardList size={14} className="text-brand-500" /> A few questions
      </p>
      <div className="flex flex-col gap-4">
        {questions.map((question) => {
          const answer = answers.find((a) => a.questionId === question.id);
          const isText = question.inputType === "text" || question.inputType === "notes";
          return (
            <fieldset key={question.id} className="m-0 min-w-0 border-0 p-0">
              <legend className="mb-1 p-0 text-[13px] font-semibold text-ink-800">
                {question.label}
                {question.isRequired && <span className="text-red-500"> *</span>}
              </legend>
              {question.description && <p className="m-0 mb-2 text-[11px] text-ink-500">{question.description}</p>}

              {isText ? (
                question.inputType === "notes" ? (
                  <textarea
                    rows={3}
                    value={answer?.textValue ?? ""}
                    onChange={(e) => setAnswer({ questionId: question.id, textValue: e.target.value })}
                    className="w-full resize-none rounded-xl border-[1.5px] border-ink-200 bg-ink-50 px-3.5 py-[11px] font-sans text-[13px] text-ink-700 outline-none focus:border-brand-500"
                  />
                ) : (
                  <input
                    type="text"
                    value={answer?.textValue ?? ""}
                    onChange={(e) => setAnswer({ questionId: question.id, textValue: e.target.value })}
                    className="w-full rounded-xl border-[1.5px] border-ink-200 bg-ink-50 px-3.5 py-[11px] font-sans text-[13px] text-ink-700 outline-none focus:border-brand-500"
                  />
                )
              ) : (
                <div className="flex flex-col gap-2">
                  {question.choices.map((choice) => {
                    const selected = answer?.choiceId === choice.id;
                    const hint = choiceHint(choice);
                    return (
                      <label
                        key={choice.id}
                        className={[
                          "flex cursor-pointer items-center justify-between gap-3 rounded-xl border-[1.5px] px-3.5 py-2.5",
                          selected ? "border-brand-500 bg-brand-50" : "border-ink-200 bg-white hover:bg-ink-50",
                        ].join(" ")}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`question-${question.id}`}
                            checked={selected}
                            onChange={() => setAnswer({ questionId: question.id, choiceId: choice.id })}
                            className="h-3.5 w-3.5 accent-brand-600"
                          />
                          <span className="text-xs font-semibold text-ink-800">{choice.label}</span>
                        </span>
                        {hint && <span className="shrink-0 text-[11px] font-semibold text-ink-500">{hint}</span>}
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
