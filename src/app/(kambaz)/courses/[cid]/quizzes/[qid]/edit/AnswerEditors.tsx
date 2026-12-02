import { FaArrowRight, FaPlus, FaTrash } from "react-icons/fa";
import { newChoice, type Question } from "../../../../../store/quizzesStore";

type Props = { question: Question; setQuestion: (question: Question) => void };

const answerLabel = (correct: boolean) =>
  correct ? (
    <span className="inline-flex w-36 shrink-0 items-center gap-1 text-sm font-semibold text-green-700">
      <FaArrowRight /> Correct Answer
    </span>
  ) : (
    <span className="w-36 shrink-0 text-sm text-neutral-600">Possible Answer</span>
  );

const addButtonClass = "border-0 bg-transparent p-0 ms-auto flex items-center gap-1 text-sm text-red-600";

export function MultipleChoiceAnswers({ question, setQuestion }: Props) {
  const choices = question.choices;
  const update = (i: number, changes: Partial<Question["choices"][number]>) =>
    setQuestion({ ...question, choices: choices.map((c, j) => (j === i ? { ...c, ...changes } : c)) });
  const markCorrect = (i: number) =>
    setQuestion({ ...question, choices: choices.map((c, j) => ({ ...c, correct: j === i })) });
  return (
    <div className="wd-mc-answers flex flex-col gap-3">
      {choices.map((choice, i) => (
        <div key={choice._id} className="wd-mc-choice flex items-start gap-2">
          <input
            type="radio"
            name={`wd-correct-${question._id}`}
            className="wd-mc-correct mt-2"
            aria-label={`Mark answer ${i + 1} correct`}
            checked={!!choice.correct}
            onChange={() => markCorrect(i)}
          />
          {answerLabel(!!choice.correct)}
          <textarea
            rows={2}
            className="wd-mc-choice-text min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
            aria-label={`Answer ${i + 1}`}
            value={choice.text}
            onChange={(e) => update(i, { text: e.target.value })}
          />
          <button
            type="button"
            className="wd-mc-remove border-0 bg-transparent p-0 mt-2 text-neutral-500 disabled:opacity-30"
            aria-label={`Remove answer ${i + 1}`}
            disabled={choices.length <= 2}
            onClick={() => {
              const rest = choices.filter((_, j) => j !== i);
              if (choice.correct) rest[0] = { ...rest[0], correct: true };
              setQuestion({ ...question, choices: rest });
            }}
          >
            <FaTrash />
          </button>
        </div>
      ))}
      <button
        type="button"
        className={`wd-mc-add ${addButtonClass}`}
        onClick={() => setQuestion({ ...question, choices: [...choices, newChoice()] })}
      >
        <FaPlus /> Add Another Answer
      </button>
    </div>
  );
}

export function TrueFalseAnswers({ question, setQuestion }: Props) {
  return (
    <div className="wd-tf-answers flex flex-col gap-2">
      {[true, false].map((value) => (
        <label key={String(value)} className="flex items-center gap-2">
          <input
            type="radio"
            name={`wd-tf-${question._id}`}
            className={value ? "wd-tf-true" : "wd-tf-false"}
            checked={question.correctAnswer === value}
            onChange={() => setQuestion({ ...question, correctAnswer: value })}
          />
          <span className={question.correctAnswer === value ? "font-semibold text-green-700" : ""}>
            {value ? "True" : "False"}
          </span>
        </label>
      ))}
    </div>
  );
}

export function FillInBlankAnswers({ question, setQuestion }: Props) {
  const answers = question.possibleAnswers ?? [];
  const setAnswers = (possibleAnswers: string[]) => setQuestion({ ...question, possibleAnswers });
  return (
    <div className="wd-blank-answers flex flex-col gap-3">
      {answers.map((answer, i) => (
        <div key={i} className="wd-blank-answer flex items-center gap-2">
          <span className="w-36 shrink-0 text-sm text-neutral-600">Possible Answer</span>
          <input
            className="wd-blank-answer-text min-w-0 flex-1 rounded border border-neutral-300 px-2 py-1 text-sm"
            aria-label={`Possible answer ${i + 1}`}
            value={answer}
            onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))}
          />
          <button
            type="button"
            className="wd-blank-remove border-0 bg-transparent p-0 text-neutral-500 disabled:opacity-30"
            aria-label={`Remove possible answer ${i + 1}`}
            disabled={answers.length <= 1}
            onClick={() => setAnswers(answers.filter((_, j) => j !== i))}
          >
            <FaTrash />
          </button>
        </div>
      ))}
      <p className="m-0 text-xs text-neutral-500">Answers are matched ignoring case and surrounding spaces.</p>
      <button type="button" className={`wd-blank-add ${addButtonClass}`} onClick={() => setAnswers([...answers, ""])}>
        <FaPlus /> Add Another Answer
      </button>
    </div>
  );
}
