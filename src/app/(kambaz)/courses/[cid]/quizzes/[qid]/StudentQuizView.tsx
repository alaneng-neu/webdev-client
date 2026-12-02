import Link from "next/link";
import QuizResults from "../QuizResults";
import useLatestAttempt from "../useLatestAttempt";
import { startBlocker } from "../attemptRules";
import { availability, formatDate, minutesLabel } from "../dates";
import { allowedAttempts, quizPoints, type Quiz } from "../../../../store/quizzesStore";

export default function StudentQuizView({
  cid,
  quiz,
  signedIn,
}: {
  cid: string;
  quiz: Quiz;
  signedIn: boolean;
}) {
  const { latest, error } = useLatestAttempt(quiz._id, signedIn);
  if (signedIn && !latest && !error) return null;

  const used = latest?.count ?? 0;
  const allowed = allowedAttempts(quiz);
  const blocker = signedIn ? startBlocker(quiz, used) : "Sign in to take this quiz.";
  const rows: [string, string | number][] = [
    ["Availability", availability(quiz).label],
    ["Due", formatDate(quiz.due) || "No due date"],
    ["Points", quizPoints(quiz)],
    ["Questions", quiz.questions.length],
    ["Time Limit", quiz.timeLimit > 0 ? minutesLabel(quiz.timeLimit) : "None"],
    ["Attempts", `${used} of ${allowed} used`],
  ];

  return (
    <div id="wd-quiz-student-view" className="max-w-4xl">
      <h2 id="wd-quiz-title" className="mb-4 text-2xl font-semibold">
        {quiz.title}
      </h2>
      <dl className="mb-4 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-semibold">{label}</dt>
            <dd className="wd-quiz-detail m-0" data-label={label}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {error && <p className="text-red-700">{error}</p>}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {blocker ? (
          <>
            <button
              type="button"
              id="wd-quiz-start"
              disabled
              className="rounded border border-neutral-300 bg-neutral-200 px-4 py-2 text-sm text-neutral-500"
            >
              {used > 0 ? "Retake Quiz" : "Start Quiz"}
            </button>
            <span id="wd-quiz-start-blocked" className="text-sm text-neutral-600">
              {blocker}
            </span>
          </>
        ) : (
          <Link
            id="wd-quiz-start"
            href={`/courses/${cid}/quizzes/${quiz._id}/take`}
            className="rounded border border-red-600 bg-red-600 px-4 py-2 text-sm text-white no-underline"
          >
            {used > 0 ? "Retake Quiz" : "Start Quiz"}
          </Link>
        )}
      </div>
      {latest?.attempt && (
        <section id="wd-quiz-last-attempt">
          <h3 className="mb-1 text-xl font-semibold">Last Attempt</h3>
          <p className="mb-3 text-sm text-neutral-600">
            Attempt {latest.attempt.attempt}, submitted {formatDate(latest.attempt.submittedAt)}
          </p>
          <QuizResults quiz={quiz} attempt={latest.attempt} />
        </section>
      )}
    </div>
  );
}
