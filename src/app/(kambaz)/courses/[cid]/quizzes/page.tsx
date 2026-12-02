"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaCaretDown, FaPlus, FaSearch, FaSortAlphaDown, FaRegCalendarAlt } from "react-icons/fa";
import QuizItem from "./QuizItem";
import ContextMenu from "./ContextMenu";
import ConfirmDialog from "./ConfirmDialog";
import * as client from "./client";
import { useQuizzesStore, type Quiz } from "../../../store/quizzesStore";
import { useAccountContext } from "../../../account/AccountContext";
import { isFaculty } from "../../../account/roles";

type SortKey = "title" | "due" | "available";

const SORT_LABELS: Record<SortKey, string> = {
  title: "Name",
  due: "Due date",
  available: "Available date",
};

// Undated quizzes sort last; ISO instants compare correctly as strings
const compareBy = (key: SortKey) => (a: Quiz, b: Quiz) => {
  if (key === "title") return a.title.localeCompare(b.title);
  if (!a[key] || !b[key]) return a[key] ? -1 : b[key] ? 1 : 0;
  return a[key].localeCompare(b[key]);
};

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const allQuizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const addQuiz = useQuizzesStore((state) => state.addQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Quiz | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      setQuizzes(await client.findQuizzesForCourse(courseId));
      setLoaded(true);
    };
    load();
  }, [courseId, setQuizzes]);

  const quizzes = allQuizzes
    .filter((q) => q.course === courseId)
    .filter((q) => q.title.toLowerCase().includes(search.trim().toLowerCase()));
  if (sortKey) quizzes.sort(compareBy(sortKey));

  const onAddQuiz = async () => {
    const quiz = await client.createQuizForCourse(courseId);
    addQuiz(quiz);
    router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
  };
  const onTogglePublish = async (quiz: Quiz) => {
    updateQuiz(await client.updateQuiz({ _id: quiz._id, published: !quiz.published }));
  };
  const onDeleteQuiz = async (quiz: Quiz) => {
    await client.deleteQuiz(quiz._id);
    deleteQuiz(quiz._id);
    setPendingDelete(null);
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            id="wd-search-quiz"
            placeholder="Search for Quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border border-neutral-300 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          {sortKey && (
            <span id="wd-quiz-sort-label" className="text-sm text-neutral-600">
              Sorted by {SORT_LABELS[sortKey]}
            </span>
          )}
          {faculty && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={onAddQuiz}
              className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
          )}
          <ContextMenu
            label="Quiz list options"
            className="wd-quizzes-menu"
            items={[
              { label: "Sort by name", className: "wd-sort-name", icon: <FaSortAlphaDown />, onSelect: () => setSortKey("title") },
              { label: "Sort by due date", className: "wd-sort-due", icon: <FaRegCalendarAlt />, onSelect: () => setSortKey("due") },
              { label: "Sort by available date", className: "wd-sort-available", icon: <FaRegCalendarAlt />, onSelect: () => setSortKey("available") },
            ]}
          />
        </div>
      </div>
      <div className="border border-neutral-300">
        <h3 className="m-0 flex items-center gap-2 bg-neutral-200 p-3 text-lg font-semibold">
          <FaCaretDown /> Assignment Quizzes
        </h3>
        {loaded && quizzes.length === 0 ? (
          <p id="wd-quizzes-empty" className="m-0 p-4 text-neutral-600">
            {search
              ? "No quizzes match your search."
              : faculty
                ? "There are no quizzes yet. Click the + Quiz button to add one."
                : "There are no quizzes available yet."}
          </p>
        ) : (
          <ul id="wd-quiz-list" className="m-0 list-none p-0">
            {quizzes.map((quiz) => (
              <QuizItem
                key={quiz._id}
                cid={courseId}
                quiz={quiz}
                faculty={faculty}
                onEdit={() => router.push(`/courses/${courseId}/quizzes/${quiz._id}`)}
                onDelete={() => setPendingDelete(quiz)}
                onTogglePublish={() => onTogglePublish(quiz)}
              />
            ))}
          </ul>
        )}
      </div>
      {pendingDelete && (
        <ConfirmDialog
          id="wd-delete-quiz-dialog"
          title="Delete Quiz"
          message={`Are you sure you want to remove ${pendingDelete.title}?`}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => onDeleteQuiz(pendingDelete)}
        />
      )}
    </div>
  );
}
