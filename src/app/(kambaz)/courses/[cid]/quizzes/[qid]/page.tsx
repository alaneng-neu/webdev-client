"use client";

import { useParams } from "next/navigation";
import QuizSummary from "./QuizSummary";
import StudentQuizView from "./StudentQuizView";
import useQuiz from "../useQuiz";
import { useAccountContext } from "../../../../account/AccountContext";
import { isFaculty } from "../../../../account/roles";

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const { currentUser } = useAccountContext();
  const { quiz, error } = useQuiz(String(qid));

  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz) return null;
  return isFaculty(currentUser) ? (
    <QuizSummary cid={String(cid)} quiz={quiz} />
  ) : (
    <StudentQuizView cid={String(cid)} quiz={quiz} signedIn={!!currentUser} />
  );
}
