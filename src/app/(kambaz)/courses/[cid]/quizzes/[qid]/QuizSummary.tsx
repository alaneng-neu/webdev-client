import Link from "next/link";
import { FaPencilAlt } from "react-icons/fa";
import { formatDate, minutesLabel } from "../dates";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  allowedAttempts,
  quizPoints,
  type Quiz,
} from "../../../../store/quizzesStore";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function QuizSummary({ cid, quiz }: { cid: string; quiz: Quiz }) {
  const base = `/courses/${cid}/quizzes/${quiz._id}`;
  const rows: [string, string | number][] = [
    ["Quiz Type", QUIZ_TYPES[quiz.quizType]],
    ["Points", quizPoints(quiz)],
    ["Assignment Group", ASSIGNMENT_GROUPS[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", quiz.timeLimit > 0 ? minutesLabel(quiz.timeLimit) : "No time limit"],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", allowedAttempts(quiz)],
    ["Show Correct Answers", SHOW_CORRECT_ANSWERS[quiz.showCorrectAnswers]],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];
  const cell = "border-b border-neutral-200 px-2 py-2 text-left";
  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <div className="mb-4 flex justify-center gap-2">
        <Link
          id="wd-quiz-preview"
          href={`${base}/preview`}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Preview
        </Link>
        <Link
          id="wd-quiz-edit"
          href={`${base}/edit`}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-1.5 text-sm text-neutral-900 no-underline"
        >
          <FaPencilAlt /> Edit
        </Link>
      </div>
      <hr className="mb-4 border-neutral-300" />
      <h2 id="wd-quiz-title" className="mb-4 text-2xl font-semibold">
        {quiz.title}
      </h2>
      <dl className="mb-6 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm sm:grid-cols-[16rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right font-semibold">{label}</dt>
            <dd className="wd-quiz-detail m-0" data-label={label}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className={cell}>Due</th>
            <th className={cell}>For</th>
            <th className={cell}>Available from</th>
            <th className={cell}>Until</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className={cell} id="wd-quiz-due">{formatDate(quiz.due) || "No due date"}</td>
            <td className={cell}>Everyone</td>
            <td className={cell} id="wd-quiz-available">{formatDate(quiz.available) || "Now"}</td>
            <td className={cell} id="wd-quiz-until">{formatDate(quiz.until) || "No end date"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
