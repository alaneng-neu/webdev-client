"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import QuizTaker from "../../QuizTaker";
import useQuiz from "../../useQuiz";
import useLatestAttempt from "../../useLatestAttempt";
import { startBlocker } from "../../attemptRules";
import * as client from "../../client";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";

export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const quizId = String(qid);
  const detailsUrl = `/courses/${cid}/quizzes/${quizId}`;
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const { quiz, error } = useQuiz(quizId);
  const { latest } = useLatestAttempt(quizId, !!currentUser && !faculty);
  const [accessCode, setAccessCode] = useState("");
  const [codeAccepted, setCodeAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const blocked = !currentUser || (!!quiz && !!latest && !!startBlocker(quiz, latest.count));

  useEffect(() => {
    if (faculty) router.replace(`${detailsUrl}/preview`);
    else if (blocked) router.replace(detailsUrl);
  }, [faculty, blocked, router, detailsUrl]);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz || !latest || faculty || blocked) return null;

  if (quiz.requiresAccessCode && !codeAccepted) {
    const begin = async () => {
      try {
        await client.checkAccessCode(quizId, accessCode);
        setCodeAccepted(true);
        setMessage("");
      } catch (e) {
        setMessage(client.errorMessage(e));
      }
    };
    return (
      <div id="wd-quiz-access" className="max-w-md">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <label htmlFor="wd-quiz-access-code-input" className="mb-1 block text-sm">
          This quiz requires an access code
        </label>
        <div className="flex gap-2">
          <input
            id="wd-quiz-access-code-input"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && begin()}
            className="min-w-0 flex-1 rounded border border-neutral-300 px-3 py-1.5"
          />
          <button
            type="button"
            id="wd-quiz-access-begin"
            onClick={begin}
            className="rounded border border-red-600 bg-red-600 px-4 py-1.5 text-sm text-white"
          >
            Begin
          </button>
        </div>
        {message && (
          <p id="wd-quiz-access-error" className="mt-2 text-sm text-red-700">
            {message}
          </p>
        )}
      </div>
    );
  }

  const onSubmit = async (answers: client.Answers) => {
    try {
      await client.submitAttempt(quizId, answers, accessCode);
      router.push(detailsUrl);
    } catch (e) {
      setMessage(client.errorMessage(e));
    }
  };

  return (
    <>
      <QuizTaker quiz={quiz} preview={false} onSubmit={onSubmit} />
      {message && (
        <p id="wd-quiz-submit-error" className="mt-3 max-w-4xl rounded bg-red-100 px-3 py-2 text-red-800">
          {message}
        </p>
      )}
    </>
  );
}
