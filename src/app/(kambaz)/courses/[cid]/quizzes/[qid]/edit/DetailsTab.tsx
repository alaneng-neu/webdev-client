import { RichTextEditor } from "../../RichText";
import { fromInputValue, toInputValue } from "../../dates";
import {
  ASSIGNMENT_GROUPS,
  QUIZ_TYPES,
  SHOW_CORRECT_ANSWERS,
  type Quiz,
} from "../../../../../store/quizzesStore";

const fieldClass =
  "w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm [font-family:inherit]";
const rowClass = "mb-4 flex flex-col gap-1 md:flex-row md:gap-4";
const rowLabelClass = "text-sm md:w-40 md:shrink-0 md:pt-2 md:text-right";
const checkClass = "mb-3 flex items-center gap-2 text-sm";

function Check({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className={checkClass}>
      <input type="checkbox" id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

export default function DetailsTab({
  quiz,
  setQuiz,
}: {
  quiz: Quiz;
  setQuiz: (quiz: Quiz) => void;
}) {
  const set = <K extends keyof Quiz>(key: K, value: Quiz[K]) => setQuiz({ ...quiz, [key]: value });
  return (
    <div id="wd-quiz-details-editor">
      <input
        id="wd-quiz-title-input"
        aria-label="Quiz title"
        value={quiz.title}
        onChange={(e) => set("title", e.target.value)}
        className={`${fieldClass} mb-4 max-w-md`}
      />
      <label htmlFor="wd-quiz-description" className="mb-1 block text-sm">
        Quiz Instructions:
      </label>
      <div className="mb-6">
        <RichTextEditor
          id="wd-quiz-description"
          value={quiz.description}
          onChange={(html) => set("description", html)}
        />
      </div>

      <div className={rowClass}>
        <label htmlFor="wd-quiz-type" className={rowLabelClass}>
          Quiz Type
        </label>
        <select
          id="wd-quiz-type"
          value={quiz.quizType}
          onChange={(e) => set("quizType", e.target.value as Quiz["quizType"])}
          className={`${fieldClass} md:max-w-xs`}
        >
          {Object.entries(QUIZ_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className={rowClass}>
        <label htmlFor="wd-quiz-group" className={rowLabelClass}>
          Assignment Group
        </label>
        <select
          id="wd-quiz-group"
          value={quiz.assignmentGroup}
          onChange={(e) => set("assignmentGroup", e.target.value as Quiz["assignmentGroup"])}
          className={`${fieldClass} md:max-w-xs`}
        >
          {Object.entries(ASSIGNMENT_GROUPS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className={rowClass}>
        <span className={rowLabelClass} />
        <div className="flex-1">
          <div className="mb-3 text-sm font-semibold">Options</div>
          <Check
            id="wd-quiz-shuffle"
            label="Shuffle Answers"
            checked={quiz.shuffleAnswers}
            onChange={(v) => set("shuffleAnswers", v)}
          />
          <div className={checkClass}>
            <input
              type="checkbox"
              id="wd-quiz-has-time-limit"
              checked={quiz.timeLimit > 0}
              onChange={(e) => set("timeLimit", e.target.checked ? 20 : 0)}
            />
            <label htmlFor="wd-quiz-has-time-limit">Time Limit</label>
            <input
              type="number"
              min={1}
              id="wd-quiz-time-limit"
              aria-label="Time limit in minutes"
              disabled={quiz.timeLimit <= 0}
              value={quiz.timeLimit > 0 ? quiz.timeLimit : ""}
              onChange={(e) => set("timeLimit", Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded border border-neutral-300 px-2 py-1 disabled:bg-neutral-100"
            />
            <span>Minutes</span>
          </div>
          <div className="mb-3 rounded border border-neutral-300 p-3">
            <Check
              id="wd-quiz-multiple-attempts"
              label="Allow Multiple Attempts"
              checked={quiz.multipleAttempts}
              onChange={(v) =>
                setQuiz({
                  ...quiz,
                  multipleAttempts: v,
                  howManyAttempts: v ? Math.max(2, quiz.howManyAttempts) : 1,
                })
              }
            />
            {quiz.multipleAttempts && (
              <div className="flex items-center gap-2 text-sm">
                <label htmlFor="wd-quiz-attempts">How Many Attempts</label>
                <input
                  type="number"
                  min={1}
                  id="wd-quiz-attempts"
                  value={quiz.howManyAttempts}
                  onChange={(e) => set("howManyAttempts", Math.max(1, Number(e.target.value) || 1))}
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                />
              </div>
            )}
          </div>
          <div className="mb-3 flex items-center gap-2 text-sm">
            <label htmlFor="wd-quiz-show-correct">Show Correct Answers</label>
            <select
              id="wd-quiz-show-correct"
              value={quiz.showCorrectAnswers}
              onChange={(e) => set("showCorrectAnswers", e.target.value as Quiz["showCorrectAnswers"])}
              className="rounded border border-neutral-300 bg-white px-2 py-1"
            >
              {Object.entries(SHOW_CORRECT_ANSWERS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3 flex items-center gap-2 text-sm">
            <label htmlFor="wd-quiz-access-code">Access Code</label>
            <input
              id="wd-quiz-access-code"
              value={quiz.accessCode ?? ""}
              onChange={(e) => set("accessCode", e.target.value)}
              className="w-48 rounded border border-neutral-300 px-2 py-1"
            />
          </div>
          <Check
            id="wd-quiz-one-at-a-time"
            label="One Question at a Time"
            checked={quiz.oneQuestionAtATime}
            onChange={(v) => set("oneQuestionAtATime", v)}
          />
          <Check
            id="wd-quiz-webcam"
            label="Webcam Required"
            checked={quiz.webcamRequired}
            onChange={(v) => set("webcamRequired", v)}
          />
          <Check
            id="wd-quiz-lock-questions"
            label="Lock Questions After Answering"
            checked={quiz.lockQuestionsAfterAnswering}
            onChange={(v) => set("lockQuestionsAfterAnswering", v)}
          />
        </div>
      </div>

      <div className={rowClass}>
        <span className={rowLabelClass}>Assign</span>
        <div className="flex-1 rounded border border-neutral-300 p-4">
          <div className="mb-1 font-semibold">Assign to</div>
          <div className="mb-4 rounded border border-neutral-300 p-2">
            <span className="rounded bg-neutral-200 px-2 py-1 text-sm">Everyone</span>
          </div>
          <label htmlFor="wd-quiz-due" className="mb-1 block text-sm font-semibold">
            Due
          </label>
          <input
            type="datetime-local"
            id="wd-quiz-due"
            value={toInputValue(quiz.due)}
            onChange={(e) => set("due", fromInputValue(e.target.value))}
            className={`${fieldClass} mb-4`}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="min-w-0 flex-1">
              <label htmlFor="wd-quiz-available" className="mb-1 block text-sm font-semibold">
                Available from
              </label>
              <input
                type="datetime-local"
                id="wd-quiz-available"
                value={toInputValue(quiz.available)}
                onChange={(e) => set("available", fromInputValue(e.target.value))}
                className={fieldClass}
              />
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="wd-quiz-until" className="mb-1 block text-sm font-semibold">
                Until
              </label>
              <input
                type="datetime-local"
                id="wd-quiz-until"
                value={toInputValue(quiz.until)}
                onChange={(e) => set("until", fromInputValue(e.target.value))}
                className={fieldClass}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
