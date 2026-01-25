"use client"

import { DiscussionSlide, Quizz } from "@rahoot/common/types/game"
import AnswerButton from "@rahoot/web/components/AnswerButton"
import Discussion from "@rahoot/web/components/game/states/Discussion"
import { ANSWERS_COLORS, ANSWERS_ICONS } from "@rahoot/web/utils/constants"
import clsx from "clsx"

type Question = Quizz["questions"][number]

type QuestionSlideProps = {
  type: "question"
  question: Question
}

type DiscussionSlideProps = {
  type: "discussion"
  discussion: DiscussionSlide
}

type Props = QuestionSlideProps | DiscussionSlideProps

const QuestionView = ({ question }: { question: Question }) => {
  const solutionIndices = Array.isArray(question.solution)
    ? question.solution
    : [question.solution]

  return (
    <div className="flex h-full flex-1 flex-col justify-between">
      <div className="mx-auto inline-flex h-full w-full max-w-7xl flex-1 flex-col items-center justify-center gap-5 px-4">
        {question.multiSelect && (
          <p className="rounded-full bg-yellow-500 px-4 py-2 text-lg font-bold text-white shadow-lg">
            Multiple answers
          </p>
        )}

        <h2 className="text-center text-2xl font-bold text-white drop-shadow-lg md:text-4xl lg:text-5xl">
          {question.question}
        </h2>

        {Boolean(question.image) && (
          <img
            alt={question.question}
            src={question.image}
            className="m-4 h-full max-h-[300px] min-h-[150px] w-auto rounded-md"
          />
        )}
      </div>

      <div className="mx-auto mb-8 grid w-full max-w-7xl grid-cols-2 gap-2 px-4 text-lg font-bold text-white md:text-xl">
        {question.answers.map((answer, key) => {
          const isCorrect = solutionIndices.includes(key)
          return (
            <AnswerButton
              key={key}
              className={clsx(
                ANSWERS_COLORS[key],
                isCorrect && "ring-4 ring-white ring-offset-2 ring-offset-transparent"
              )}
              icon={ANSWERS_ICONS[key]}
              disabled
            >
              <span className="flex items-center gap-2">
                {isCorrect && (
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-white text-green-600">
                    ✓
                  </span>
                )}
                {answer}
              </span>
            </AnswerButton>
          )
        })}
      </div>
    </div>
  )
}

const PreviewSlide = (props: Props) => {
  if (props.type === "question") {
    return <QuestionView question={props.question} />
  }
  return <Discussion data={props.discussion} />
}

export default PreviewSlide
