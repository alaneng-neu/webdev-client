import { useState } from "react";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import QuestionEditor from "./QuestionEditor";
import { Html } from "../../RichText";
import { QUESTION_TYPES, newQuestion, type Question } from "../../../../../store/quizzesStore";

function QuestionPreview({
  question,
  number,
  onEdit,
  onDelete,
}: {
  question: Question;
  number: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="wd-question-preview rounded border border-neutral-300 bg-white">
      <div className="flex items-center gap-3 border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <span className="font-semibold">Question {number}</span>
        <span className="wd-question-preview-title text-sm text-neutral-600">
          {question.title} ({QUESTION_TYPES[question.type]})
        </span>
        <span className="ms-auto text-sm">{question.points} pts</span>
        <button type="button" className="wd-question-edit border-0 bg-transparent p-0 text-neutral-600" aria-label={`Edit question ${number}`} onClick={onEdit}>
          <FaPencilAlt />
        </button>
        <button type="button" className="wd-question-delete border-0 bg-transparent p-0 text-red-600" aria-label={`Delete question ${number}`} onClick={onDelete}>
          <FaTrash />
        </button>
      </div>
      <div className="p-3 text-sm">
        <Html html={question.question || "<em>No question text</em>"} className="mb-3" />
        {question.type === "MULTIPLE_CHOICE" && (
          <ul className="m-0 list-none p-0">
            {question.choices.map((c) => (
              <li key={c._id} className={c.correct ? "font-semibold text-green-700" : ""}>
                {c.correct ? "Correct: " : ""}
                {c.text}
              </li>
            ))}
          </ul>
        )}
        {question.type === "TRUE_FALSE" && (
          <p className="m-0 font-semibold text-green-700">Correct: {question.correctAnswer ? "True" : "False"}</p>
        )}
        {question.type === "FILL_IN_BLANK" && (
          <p className="m-0 font-semibold text-green-700">Accepted: {question.possibleAnswers?.join(", ")}</p>
        )}
      </div>
    </div>
  );
}

export default function QuestionsTab({
  questions,
  setQuestions,
}: {
  questions: Question[];
  setQuestions: (questions: Question[]) => void;
}) {
  const [editing, setEditing] = useState<Set<string>>(new Set());
  // Ids added since the last Update Question: cancelling one of these removes it instead of reverting
  const [unsaved, setUnsaved] = useState<Set<string>>(new Set());

  const without = (set: Set<string>, id: string) => new Set([...set].filter((x) => x !== id));
  const stopEditing = (id: string) => {
    setEditing((s) => without(s, id));
    setUnsaved((s) => without(s, id));
  };
  const addQuestion = () => {
    const question = newQuestion();
    setQuestions([...questions, question]);
    setEditing((s) => new Set(s).add(question._id));
    setUnsaved((s) => new Set(s).add(question._id));
  };
  const saveQuestion = (question: Question) => {
    setQuestions(questions.map((q) => (q._id === question._id ? question : q)));
    stopEditing(question._id);
  };
  const cancelQuestion = (id: string) => {
    if (unsaved.has(id)) setQuestions(questions.filter((q) => q._id !== id));
    stopEditing(id);
  };
  const deleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q._id !== id));
    stopEditing(id);
  };

  return (
    <div id="wd-quiz-questions-editor">
      {questions.length === 0 && (
        <p id="wd-quiz-no-questions" className="text-center text-neutral-600">
          This quiz has no questions yet.
        </p>
      )}
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {questions.map((question, i) => (
          <li key={question._id} className="wd-question">
            {editing.has(question._id) ? (
              <QuestionEditor
                initial={question}
                onSave={saveQuestion}
                onCancel={() => cancelQuestion(question._id)}
              />
            ) : (
              <QuestionPreview
                question={question}
                number={i + 1}
                onEdit={() => setEditing((s) => new Set(s).add(question._id))}
                onDelete={() => deleteQuestion(question._id)}
              />
            )}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          id="wd-quiz-new-question"
          onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm"
        >
          <FaPlus /> New Question
        </button>
      </div>
    </div>
  );
}
