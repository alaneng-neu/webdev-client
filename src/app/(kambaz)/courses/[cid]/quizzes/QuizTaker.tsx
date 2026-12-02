"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaCaretLeft, FaCaretRight, FaInfoCircle, FaRegClock } from "react-icons/fa";
import { Html } from "./RichText";
import { formatDate } from "./dates";
import type { Answers } from "./client";
import type { Question, Quiz } from "../../../store/quizzesStore";

const shuffled = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const formatRemaining = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

function QuestionCard({
  question,
  number,
  answer,
  onAnswer,
}: {
  question: Question;
  number: number;
  answer: string;
  onAnswer: (answer: string) => void;
}) {
  const options =
    question.type === "MULTIPLE_CHOICE"
      ? question.choices.map((c) => ({ value: c._id, label: c.text }))
      : [
          { value: "true", label: "True" },
          { value: "false", label: "False" },
        ];
  return (
    <div className="wd-take-question rounded border border-neutral-300 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-3 py-2">
        <span className="font-semibold">Question {number}</span>
        <span className="text-sm">{question.points} pts</span>
      </div>
      <div className="p-4 text-sm">
        <Html html={question.question} className="mb-4" />
        <hr className="mb-3 border-neutral-200" />
        {question.type === "FILL_IN_BLANK" ? (
          <input
            className="wd-take-blank w-full max-w-xs rounded border border-neutral-300 px-2 py-1"
            aria-label={`Answer for question ${number}`}
            value={answer}
            onChange={(e) => onAnswer(e.target.value)}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {options.map((o) => (
              <label key={o.value} className="wd-take-option flex items-center gap-2 border-b border-neutral-100 pb-2">
                <input
                  type="radio"
                  name={`wd-take-${question._id}`}
                  value={o.value}
                  checked={answer === o.value}
                  onChange={() => onAnswer(o.value)}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function QuizTaker({
  quiz,
  preview,
  onSubmit,
}: {
  quiz: Quiz;
  preview: boolean;
  onSubmit: (answers: Answers) => Promise<void>;
}) {
  const [startedAt] = useState(() => new Date());
  // Shuffled once per sitting so choices don't jump around while answering
  const [questions] = useState(() =>
    quiz.questions.map((q) =>
      quiz.shuffleAnswers && q.type === "MULTIPLE_CHOICE" ? { ...q, choices: shuffled(q.choices) } : q,
    ),
  );
  const [answers, setAnswers] = useState<Answers>({});
  const [current, setCurrent] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const submitted = useRef(false);
  const oneAtATime = quiz.oneQuestionAtATime && questions.length > 1;
  const locked = quiz.lockQuestionsAfterAnswering;
  const deadline = quiz.timeLimit > 0 ? startedAt.getTime() + quiz.timeLimit * 60_000 : null;
  const remaining = deadline === null ? null : deadline - now;

  const submit = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      await onSubmit(answers);
    } finally {
      submitted.current = false;
      setSubmitting(false);
    }
  }, [answers, onSubmit]);

  useEffect(() => {
    if (deadline === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const autoSubmitted = useRef(false);
  useEffect(() => {
    if (remaining === null || remaining > 0 || autoSubmitted.current) return;
    autoSubmitted.current = true;
    submit();
  }, [remaining, submit]);

  const shown = oneAtATime ? [questions[current]] : questions;
  const answered = (q: Question) => !!answers[q._id]?.trim();

  return (
    <div id="wd-quiz-taker" className="max-w-4xl">
      <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
      {preview && (
        <p id="wd-quiz-preview-banner" className="mb-3 flex items-center gap-2 rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          <FaInfoCircle /> This is a preview of the published version of the quiz
        </p>
      )}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Started: {formatDate(startedAt.toISOString())}</span>
        {remaining !== null && (
          <span id="wd-quiz-timer" className="inline-flex items-center gap-1 font-semibold">
            <FaRegClock /> Time remaining: {formatRemaining(remaining)}
          </span>
        )}
      </div>
      <h3 className="mb-2 text-xl">Quiz Instructions</h3>
      <Html html={quiz.description} className="mb-4 text-sm" />
      <hr className="mb-4 border-neutral-300" />

      <div className="flex flex-col gap-6 md:flex-row">
        <div className="min-w-0 flex-1">
          <ol className="m-0 flex list-none flex-col gap-4 p-0">
            {shown.map((q) => (
              <li key={q._id}>
                <QuestionCard
                  question={q}
                  number={questions.indexOf(q) + 1}
                  answer={answers[q._id] ?? ""}
                  onAnswer={(answer) => setAnswers((a) => ({ ...a, [q._id]: answer }))}
                />
              </li>
            ))}
          </ol>
          {oneAtATime && (
            <div className="mt-4 flex justify-between">
              {!locked && current > 0 ? (
                <button
                  type="button"
                  id="wd-quiz-prev"
                  onClick={() => setCurrent(current - 1)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
                >
                  <FaCaretLeft /> Previous
                </button>
              ) : (
                <span />
              )}
              {current < questions.length - 1 && (
                <button
                  type="button"
                  id="wd-quiz-next"
                  onClick={() => setCurrent(current + 1)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
                >
                  Next <FaCaretRight />
                </button>
              )}
            </div>
          )}
          <div className="mt-6 flex items-center justify-end gap-3 rounded border border-neutral-300 p-3">
            {questions.length === 0 && <span className="text-sm text-neutral-600">This quiz has no questions.</span>}
            <button
              type="button"
              id="wd-quiz-submit"
              disabled={submitting}
              onClick={submit}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm disabled:opacity-50"
            >
              Submit Quiz
            </button>
          </div>
        </div>
        {oneAtATime && !locked && (
          <nav aria-label="Questions" className="md:w-48">
            <h4 className="mb-2 font-semibold">Questions</h4>
            <ul className="m-0 list-none p-0 text-sm">
              {questions.map((q, i) => (
                <li key={q._id}>
                  <button
                    type="button"
                    className={`wd-quiz-jump border-0 bg-transparent px-0 py-0.5 text-left ${i === current ? "font-semibold" : "text-red-600"}`}
                    onClick={() => setCurrent(i)}
                  >
                    Question {i + 1}
                    {answered(q) ? "" : " (unanswered)"}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
