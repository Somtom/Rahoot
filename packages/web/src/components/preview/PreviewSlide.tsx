"use client"

import { DiscussionSlide, Quizz } from "@rahoot/common/types/game"
import AnswerButton from "@rahoot/web/components/AnswerButton"
import QuestionHeader from "@rahoot/web/components/game/QuestionHeader"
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
      <div className="mx-auto inline-flex h-full w-[95%] flex-1 flex-col items-center justify-center gap-5 px-4">
        <QuestionHeader
          question={question.question}
          image={question.image}
          multiSelect={question.multiSelect}
        />
      </div>

      <div className="mx-auto mb-8 grid w-[95%] grid-cols-2 gap-2 px-4 text-lg font-bold text-white md:text-xl">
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
