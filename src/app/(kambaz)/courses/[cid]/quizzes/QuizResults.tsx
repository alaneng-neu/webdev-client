import { FaCheck, FaTimes } from "react-icons/fa";
import { Html } from "./RichText";
import type { Attempt, Question, Quiz } from "../../../store/quizzesStore";

function AnswerOptions({
  options,
  selected,
  accepted,
}: {
  options: { value: string; label: string }[];
  selected: string;
  accepted?: string[];
}) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {options.map((o) => {
        const isCorrect = accepted?.includes(o.value);
        return (
          <li
            key={o.value}
            className={`flex items-center gap-2 rounded px-2 py-1 ${isCorrect ? "bg-green-50 font-semibold text-green-800" : ""}`}
          >
            <input type="radio" disabled checked={o.value === selected} readOnly aria-label={o.label} />
            <span>{o.label}</span>
            {isCorrect && <span className="text-xs">(correct answer)</span>}
          </li>
        );
      })}
    </ul>
  );
}

function ResultCard({
  question,
  number,
  answer,
  correct,
  accepted,
}: {
  question: Question;
  number: number;
  answer: string;
  correct: boolean;
  accepted?: string[];
}) {
  return (
    <div
      className={`wd-result-question rounded border-2 bg-white ${correct ? "wd-result-correct border-green-600" : "wd-result-incorrect border-red-600"}`}
    >
      <div
        className={`flex items-center gap-2 px-3 py-2 ${correct ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
      >
        {correct ? <FaCheck /> : <FaTimes />}
        <span className="font-semibold">Question {number}</span>
        <span className="text-sm">{correct ? "Correct" : "Incorrect"}</span>
        <span className="ms-auto text-sm">
          {correct ? question.points : 0} / {question.points} pts
        </span>
      </div>
      <div className="p-3 text-sm">
        <Html html={question.question} className="mb-3" />
        {question.type === "MULTIPLE_CHOICE" && (
          <AnswerOptions
            options={question.choices.map((c) => ({ value: c._id, label: c.text }))}
            selected={answer}
            accepted={accepted}
          />
        )}
        {question.type === "TRUE_FALSE" && (
          <AnswerOptions
            options={[
              { value: "true", label: "True" },
              { value: "false", label: "False" },
            ]}
            selected={answer}
            accepted={accepted}
          />
        )}
        {question.type === "FILL_IN_BLANK" && (
          <>
            <p className="m-0 mb-1">
              Your answer: <span className="wd-result-answer font-semibold">{answer || "(no answer)"}</span>
            </p>
            {accepted && (
              <p className="m-0 text-green-800">
                Accepted answers: <span className="font-semibold">{accepted.join(", ")}</span>
              </p>
            )}
          </>
        )}
        {!answer && question.type !== "FILL_IN_BLANK" && (
          <p className="m-0 mt-1 text-neutral-500">(no answer)</p>
        )}
      </div>
    </div>
  );
}

export default function QuizResults({ quiz, attempt }: { quiz: Quiz; attempt: Attempt }) {
  const graded = new Map(attempt.answers.map((a) => [a.question, a]));
  return (
    <div id="wd-quiz-results">
      <div className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-3">
        <div id="wd-quiz-score" className="text-xl font-semibold">
          Score: {attempt.score} / {attempt.total}
        </div>
        {!attempt.key && (
          <p className="m-0 mt-1 text-sm text-neutral-600">Correct answers are hidden for this quiz.</p>
        )}
      </div>
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {/* Questions added after this attempt weren't part of it */}
        {quiz.questions.filter((q) => graded.has(q._id)).map((question, i) => {
          const result = graded.get(question._id);
          return (
            <li key={question._id}>
              <ResultCard
                question={question}
                number={i + 1}
                answer={result?.answer ?? ""}
                correct={!!result?.correct}
                accepted={attempt.key?.[question._id]}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
