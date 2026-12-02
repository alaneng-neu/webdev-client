import axios from "axios";
import type { Attempt, Quiz } from "../../../store/quizzesStore";

// Every quiz route reads the session: faculty and students get different views of the same quiz
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export type Answers = Record<string, string>;

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};

export const createQuizForCourse = async (
  courseId: string,
  quiz: Partial<Quiz> = {},
): Promise<Quiz> => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data;
};

export const findQuizById = async (quizId: string): Promise<Quiz> => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data;
};

export const updateQuiz = async (quiz: Partial<Quiz> & { _id: string }): Promise<Quiz> => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};

export const deleteQuiz = async (quizId: string) => {
  await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
};

export const previewQuiz = async (quizId: string, answers: Answers): Promise<Attempt> => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/preview`, {
    answers,
  });
  return data;
};

export const findLatestAttempt = async (
  quizId: string,
): Promise<{ attempt: Attempt | null; count: number }> => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
  return data;
};

export const checkAccessCode = async (quizId: string, accessCode: string) => {
  await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/access`, { accessCode });
};

export const submitAttempt = async (
  quizId: string,
  answers: Answers,
  accessCode: string,
): Promise<Attempt> => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    answers,
    accessCode,
  });
  return data;
};

export const errorMessage = (e: unknown) =>
  axios.isAxiosError(e) ? (e.response?.data?.message ?? e.message) : String(e);
