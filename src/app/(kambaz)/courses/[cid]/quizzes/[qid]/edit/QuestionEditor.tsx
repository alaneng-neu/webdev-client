import { useState } from "react";
import { RichTextEditor } from "../../RichText";
import { FillInBlankAnswers, MultipleChoiceAnswers, TrueFalseAnswers } from "./AnswerEditors";
import {
  QUESTION_TYPES,
  newQuestion,
  type Question,
  type QuestionType,
} from "../../../../../store/quizzesStore";

const INSTRUCTIONS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then define all possible correct answers for the blank. Students will see the question followed by a small text box to type their answer.",
};

// Switching type keeps what was typed, but makes sure the new type has answers to edit
const withType = (question: Question, type: QuestionType): Question => {
  const defaults = newQuestion(type);
  return {
    ...question,
    type,
    choices: type === "MULTIPLE_CHOICE" && question.choices.length < 2 ? defaults.choices : question.choices,
    possibleAnswers:
      type === "FILL_IN_BLANK" && !question.possibleAnswers?.length
        ? defaults.possibleAnswers
        : question.possibleAnswers,
  };
};

const validate = (q: Question) => {
  if (q.type === "MULTIPLE_CHOICE") {
    if (q.choices.some((c) => !c.text.trim())) return "Every answer needs text.";
    if (!q.choices.some((c) => c.correct)) return "Select the correct answer.";
  }
  if (q.type === "FILL_IN_BLANK" && !q.possibleAnswers?.some((a) => a.trim()))
    return "Add at least one possible answer.";
  return "";
};

export default function QuestionEditor({
  initial,
  onSave,
  onCancel,
}: {
  initial: Question;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [question, setQuestion] = useState<Question>(initial);
  const [error, setError] = useState("");

  const save = () => {
    const problem = validate(question);
    if (problem) {
      setError(problem);
      return;
    }
    onSave({
      ...question,
      possibleAnswers: (question.possibleAnswers ?? []).map((a) => a.trim()).filter(Boolean),
    });
  };

  return (
    <div className="wd-question-editor rounded border border-neutral-300 bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 p-3">
        <input
          className="wd-question-title w-48 rounded border border-neutral-300 px-2 py-1 text-sm"
          aria-label="Question title"
          value={question.title}
          onChange={(e) => setQuestion({ ...question, title: e.target.value })}
        />
        <select
          className="wd-question-type rounded border border-neutral-300 bg-white px-2 py-1 text-sm"
          aria-label="Question type"
          value={question.type}
          onChange={(e) => setQuestion(withType(question, e.target.value as QuestionType))}
        >
          {Object.entries(QUESTION_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="ms-auto flex items-center gap-2 text-sm font-semibold">
          pts:
          <input
            type="number"
            min={0}
            className="wd-question-points w-20 rounded border border-neutral-300 px-2 py-1 font-normal"
            value={question.points}
            onChange={(e) => setQuestion({ ...question, points: Math.max(0, Number(e.target.value) || 0) })}
          />
        </label>
      </div>
      <div className="p-3">
        <p className="mb-2 text-sm text-neutral-600">{INSTRUCTIONS[question.type]}</p>
        <div className="mb-1 font-semibold">Question:</div>
        <div className="mb-4">
          <RichTextEditor
            id={`wd-question-body-${question._id}`}
            value={question.question}
            onChange={(html) => setQuestion({ ...question, question: html })}
          />
        </div>
        <div className="mb-2 font-semibold">Answers:</div>
        {question.type === "MULTIPLE_CHOICE" && (
          <MultipleChoiceAnswers question={question} setQuestion={setQuestion} />
        )}
        {question.type === "TRUE_FALSE" && <TrueFalseAnswers question={question} setQuestion={setQuestion} />}
        {question.type === "FILL_IN_BLANK" && (
          <FillInBlankAnswers question={question} setQuestion={setQuestion} />
        )}
        {error && <p className="wd-question-error mt-3 mb-0 text-sm text-red-700">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="wd-question-update rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm text-white"
            onClick={save}
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
