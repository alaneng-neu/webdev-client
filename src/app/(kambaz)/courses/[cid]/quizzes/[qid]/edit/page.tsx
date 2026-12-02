"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import DetailsTab from "./DetailsTab";
import QuestionsTab from "./QuestionsTab";
import useQuiz from "../../useQuiz";
import * as client from "../../client";
import { quizPoints, useQuizzesStore, type Quiz } from "../../../../../store/quizzesStore";
import { useAccountContext } from "../../../../../account/AccountContext";
import { isFaculty } from "../../../../../account/roles";

export default function QuizEditorPage() {
  // useSearchParams needs a Suspense boundary or Next bails the whole route out of prerendering
  return (
    <Suspense>
      <QuizEditorLoader />
    </Suspense>
  );
}

function QuizEditorLoader() {
  const { cid, qid } = useParams();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = isFaculty(currentUser);
  const { quiz, error } = useQuiz(String(qid));

  useEffect(() => {
    if (!faculty) router.replace(`/courses/${cid}/quizzes/${qid}`);
  }, [faculty, router, cid, qid]);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz || !faculty) return null;
  return <QuizEditor key={quiz._id} cid={String(cid)} initial={quiz} />;
}

type Tab = "details" | "questions";

function QuizEditor({ cid, initial }: { cid: string; initial: Quiz }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: Tab = searchParams.get("tab") === "questions" ? "questions" : "details";
  const updateQuizInStore = useQuizzesStore((state) => state.updateQuiz);
  const [quiz, setQuiz] = useState<Quiz>(initial);
  const [error, setError] = useState("");
  const listUrl = `/courses/${cid}/quizzes`;

  const save = async (changes: Partial<Quiz> = {}) => {
    try {
      const saved = await client.updateQuiz({ ...quiz, ...changes });
      updateQuizInStore(saved);
      return true;
    } catch (e) {
      setError(client.errorMessage(e));
      return false;
    }
  };
  const onSave = async () => {
    if (await save()) router.push(`${listUrl}/${quiz._id}`);
  };
  const onSaveAndPublish = async () => {
    if (await save({ published: true })) router.push(listUrl);
  };
  const showTab = (next: Tab) =>
    router.replace(next === "questions" ? `${pathname}?tab=questions` : pathname, { scroll: false });

  const tabClass = (t: Tab) =>
    `-mb-px rounded-t border px-4 py-2 text-sm ${
      tab === t
        ? "border-neutral-300 border-b-white bg-white text-neutral-900"
        : "border-transparent bg-transparent text-red-600"
    }`;

  return (
    <div id="wd-quiz-editor" className="max-w-4xl">
      <div className="mb-3 flex items-center justify-end gap-4 text-lg">
        <span id="wd-quiz-editor-points">Points {quizPoints(quiz)}</span>
        {quiz.published ? (
          <span className="inline-flex items-center gap-1 text-sm text-green-700">
            <FaCheckCircle /> Published
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-sm text-neutral-500">
            <FaBan /> Not Published
          </span>
        )}
      </div>
      <div role="tablist" className="mb-4 flex border-b border-neutral-300">
        <button
          type="button"
          role="tab"
          id="wd-quiz-tab-details"
          aria-selected={tab === "details"}
          className={tabClass("details")}
          onClick={() => showTab("details")}
        >
          Details
        </button>
        <button
          type="button"
          role="tab"
          id="wd-quiz-tab-questions"
          aria-selected={tab === "questions"}
          className={tabClass("questions")}
          onClick={() => showTab("questions")}
        >
          Questions
        </button>
      </div>

      {tab === "details" && <DetailsTab quiz={quiz} setQuiz={setQuiz} />}
      {/* Kept mounted so questions open for editing survive a trip to the Details tab */}
      <div hidden={tab !== "questions"}>
        <QuestionsTab
          questions={quiz.questions}
          setQuestions={(questions) => setQuiz((q) => ({ ...q, questions }))}
        />
      </div>

      {error && (
        <p id="wd-quiz-editor-error" className="mt-4 rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <hr className="my-6 border-0 border-t border-neutral-300" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          id="wd-quiz-cancel"
          onClick={() => router.push(listUrl)}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-quiz-save-publish"
          onClick={onSaveAndPublish}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900"
        >
          Save &amp; Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          onClick={onSave}
          className="rounded border border-red-600 bg-red-600 px-4 py-2 text-sm text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}
