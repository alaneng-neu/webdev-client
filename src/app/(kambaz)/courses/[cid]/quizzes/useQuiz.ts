"use client";

import { useEffect, useState } from "react";
import * as client from "./client";
import type { Quiz } from "../../../store/quizzesStore";

// Quiz pages fetch their own copy: the list cache may be missing or hold the student-stripped view
export default function useQuiz(quizId: string) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const loaded = await client.findQuizById(quizId);
        if (!cancelled) setQuiz(loaded);
      } catch (e) {
        if (!cancelled) setError(client.errorMessage(e));
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [quizId]);

  return { quiz, setQuiz, error };
}
