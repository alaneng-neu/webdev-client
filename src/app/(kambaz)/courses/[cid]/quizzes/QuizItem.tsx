import Link from "next/link";
import { FaBan, FaCheckCircle, FaPencilAlt, FaRocket, FaTrash } from "react-icons/fa";
import ContextMenu from "./ContextMenu";
import { availability, formatDate } from "./dates";
import { quizPoints, type Quiz } from "../../../store/quizzesStore";

export default function QuizItem({
  cid,
  quiz,
  faculty,
  onEdit,
  onDelete,
  onTogglePublish,
}: {
  cid: string;
  quiz: Quiz;
  faculty: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
}) {
  const { label } = availability(quiz);
  const count = quiz.questions.length;
  return (
    <li
      className={`wd-quiz-list-item flex items-center gap-3 border-b border-l-[3px] border-neutral-300 bg-white p-3 ${
        quiz.published ? "border-l-green-600" : "border-l-neutral-300"
      }`}
    >
      <FaRocket className={`shrink-0 text-xl ${quiz.published ? "text-green-700" : "text-neutral-400"}`} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/courses/${cid}/quizzes/${quiz._id}`}
          className="wd-quiz-link font-semibold text-neutral-900 no-underline"
        >
          {quiz.title}
        </Link>
        <div className="wd-quiz-meta mt-1 flex flex-wrap gap-x-2 text-sm text-neutral-600">
          <span className="wd-quiz-availability font-semibold">{label}</span>
          {quiz.due && (
            <>
              <span>|</span>
              <span>
                <b>Due</b> {formatDate(quiz.due)}
              </span>
            </>
          )}
          <span>|</span>
          <span className="wd-quiz-points">{quizPoints(quiz)} pts</span>
          <span>|</span>
          <span className="wd-quiz-question-count">
            {count} {count === 1 ? "Question" : "Questions"}
          </span>
          {!faculty && quiz.lastAttempt && (
            <>
              <span>|</span>
              <span className="wd-quiz-score font-semibold text-neutral-900">
                Score {quiz.lastAttempt.score} / {quiz.lastAttempt.total}
              </span>
            </>
          )}
        </div>
      </div>
      {faculty && (
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onTogglePublish}
            className="wd-quiz-publish-toggle border-0 bg-transparent p-0 text-xl"
            title={quiz.published ? "Published. Click to unpublish" : "Unpublished. Click to publish"}
            aria-label={quiz.published ? `Unpublish ${quiz.title}` : `Publish ${quiz.title}`}
          >
            {quiz.published ? (
              <FaCheckCircle className="text-green-600" />
            ) : (
              <FaBan className="text-neutral-500" />
            )}
          </button>
          <ContextMenu
            label={`Options for ${quiz.title}`}
            className="wd-quiz-menu border-0"
            items={[
              { label: "Edit", className: "wd-quiz-menu-edit", icon: <FaPencilAlt />, onSelect: onEdit },
              { label: "Delete", className: "wd-quiz-menu-delete", icon: <FaTrash />, onSelect: onDelete },
              {
                label: quiz.published ? "Unpublish" : "Publish",
                className: "wd-quiz-menu-publish",
                icon: quiz.published ? <FaBan /> : <FaCheckCircle />,
                onSelect: onTogglePublish,
              },
            ]}
          />
        </div>
      )}
    </li>
  );
}
