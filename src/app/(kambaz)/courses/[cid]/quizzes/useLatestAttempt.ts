"use client";

import { useEffect, useState } from "react";
import * as client from "./client";
import type { Attempt } from "../../../store/quizzesStore";

export type LatestAttempt = { attempt: Attempt | null; count: number };

export default function useLatestAttempt(quizId: string, enabled: boolean) {
  const [latest, setLatest] = useState<LatestAttempt | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = async () => {
      try {
        const loaded = await client.findLatestAttempt(quizId);
        if (!cancelled) setLatest(loaded);
      } catch (e) {
        if (!cancelled) setError(client.errorMessage(e));
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [quizId, enabled]);

  return { latest, error };
}
