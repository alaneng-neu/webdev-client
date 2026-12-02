import { availability } from "./dates";
import { allowedAttempts, type Quiz } from "../../../store/quizzesStore";

// The server enforces the same rules on submit; this only decides what the UI offers
export const startBlocker = (quiz: Quiz, attemptsUsed: number) => {
  const { status, label } = availability(quiz);
  if (status === "NOT_YET") return `${label}.`;
  if (status === "CLOSED") return "This quiz is closed.";
  const allowed = allowedAttempts(quiz);
  if (attemptsUsed >= allowed)
    return allowed === 1
      ? "You have already taken this quiz."
      : `You have used all ${allowed} attempts.`;
  return "";
};
