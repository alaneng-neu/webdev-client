"use client";

import { create } from "zustand";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

// Answer-key fields are optional because the server strips them for students
export type Choice = { _id: string; text: string; correct?: boolean };

export type Question = {
  _id: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer?: boolean;
  possibleAnswers?: string[];
};

export type AttemptSummary = { score: number; total: number; attempt: number };

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  published: boolean;
  quizType: "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
  assignmentGroup: "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: "IMMEDIATELY" | "AFTER_DUE_DATE" | "NEVER";
  accessCode?: string;
  requiresAccessCode?: boolean;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  due: string;
  available: string;
  until: string;
  questions: Question[];
  lastAttempt?: AttemptSummary | null;
};

export type GradedAnswer = { question: string; answer: string; correct: boolean };

export type Attempt = AttemptSummary & {
  _id?: string;
  submittedAt: string;
  answers: GradedAnswer[];
  // Accepted answers per question id; null when the quiz hides correct answers
  key: Record<string, string[]> | null;
};

export const QUIZ_TYPES: Record<Quiz["quizType"], string> = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const ASSIGNMENT_GROUPS: Record<Quiz["assignmentGroup"], string> = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

export const SHOW_CORRECT_ANSWERS: Record<Quiz["showCorrectAnswers"], string> = {
  IMMEDIATELY: "Immediately",
  AFTER_DUE_DATE: "After due date",
  NEVER: "Never",
};

export const QUESTION_TYPES: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};

const newId = () => crypto.randomUUID();

export const newChoice = (text = ""): Choice => ({ _id: newId(), text, correct: false });

export const newQuestion = (type: QuestionType = "MULTIPLE_CHOICE"): Question => ({
  _id: newId(),
  type,
  title: "New Question",
  points: 1,
  question: "",
  choices: type === "MULTIPLE_CHOICE" ? [{ ...newChoice(), correct: true }, newChoice()] : [],
  correctAnswer: true,
  possibleAnswers: type === "FILL_IN_BLANK" ? [""] : [],
});

export const quizPoints = (quiz: Pick<Quiz, "questions">) =>
  quiz.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

export const allowedAttempts = (quiz: Quiz) =>
  quiz.multipleAttempts ? Math.max(1, quiz.howManyAttempts || 1) : 1;

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? { ...q, ...quiz } : q)),
    })),
  deleteQuiz: (quizId) =>
    set((state) => ({ quizzes: state.quizzes.filter((q) => q._id !== quizId) })),
}));
