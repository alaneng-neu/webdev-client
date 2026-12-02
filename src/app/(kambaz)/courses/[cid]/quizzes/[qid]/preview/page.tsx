"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt, FaRedo } from "react-icons/fa";
import QuizTaker from "../../QuizTaker";
import QuizResults from "../../QuizResults";
import useQuiz from "../../useQuiz";
import * as client from "../../client";
import type { Attempt } from "../../../../../store/quizzesStore";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";

export default function QuizPreview() {
  const { cid, qid } = useParams();
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const { quiz, error } = useQuiz(quizId);
  const [result, setResult] = useState<Attempt | null>(null);
  const [sitting, setSitting] = useState(0);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!faculty) router.replace(`/courses/${cid}/quizzes/${quizId}`);
  }, [faculty, router, cid, quizId]);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz || !faculty) return null;

  const onSubmit = async (answers: client.Answers) => {
    try {
      setResult(await client.previewQuiz(quizId, answers));
      setSubmitError("");
    } catch (e) {
      setSubmitError(client.errorMessage(e));
    }
  };

  return (
    <div id="wd-quiz-preview-screen">
      {result ? (
        <div className="max-w-4xl">
          <h2 className="mb-3 text-2xl font-semibold">{quiz.title}: preview results</h2>
          <QuizResults quiz={quiz} attempt={result} />
          <button
            type="button"
            id="wd-quiz-preview-again"
            onClick={() => {
              setResult(null);
              setSitting(sitting + 1);
            }}
            className="mt-4 inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm"
          >
            <FaRedo /> Preview Again
          </button>
        </div>
      ) : (
        <QuizTaker key={sitting} quiz={quiz} preview onSubmit={onSubmit} />
      )}
      {submitError && <p className="mt-3 text-red-700">{submitError}</p>}
      <Link
        id="wd-quiz-keep-editing"
        href={`/courses/${cid}/quizzes/${quizId}/edit?tab=questions`}
        className="mt-6 flex max-w-4xl items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-sm text-neutral-900 no-underline"
      >
        <FaPencilAlt /> Keep Editing This Quiz
      </Link>
    </div>
  );
}
