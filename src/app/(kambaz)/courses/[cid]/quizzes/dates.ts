import type { Quiz } from "../../../store/quizzesStore";

const pad = (n: number) => String(n).padStart(2, "0");

// datetime-local inputs speak local wall-clock time; the server stores ISO instants
export const toInputValue = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fromInputValue = (local: string) => (local ? new Date(local).toISOString() : "");

export const formatDate = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const month = d.toLocaleString("en-US", { month: "short" });
  const hours = d.getHours() % 12 || 12;
  const suffix = d.getHours() < 12 ? "am" : "pm";
  return `${month} ${d.getDate()} at ${hours}:${pad(d.getMinutes())}${suffix}`;
};

export const minutesLabel = (n: number) => `${n} ${n === 1 ? "Minute" : "Minutes"}`;

export type Availability = { status: "CLOSED" | "AVAILABLE" | "NOT_YET"; label: string };

export const availability = (
  quiz: Pick<Quiz, "available" | "until">,
  now = new Date(),
): Availability => {
  if (quiz.available && now < new Date(quiz.available))
    return { status: "NOT_YET", label: `Not available until ${formatDate(quiz.available)}` };
  if (quiz.until && now > new Date(quiz.until)) return { status: "CLOSED", label: "Closed" };
  return { status: "AVAILABLE", label: "Available" };
};
