"use client"

import { Quizz } from "@rahoot/common/types/game"
import background from "@rahoot/web/assets/background.webp"
import Button from "@rahoot/web/components/Button"
import PreviewSlide from "@rahoot/web/components/preview/PreviewSlide"
import Image from "next/image"
import { useCallback, useEffect, useMemo, useState } from "react"

type Props = {
  quiz: Quizz
  onClose: () => void
}

type Slide =
  | { type: "question"; questionIndex: number }
  | { type: "discussion"; questionIndex: number }

const QuizPreviewModal = ({ quiz, onClose }: Props) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)

  // Build slides array: for each question, add question slide + discussion slide (if exists)
  const slides = useMemo(() => {
    const result: Slide[] = []
    quiz.questions.forEach((question, index) => {
      result.push({ type: "question", questionIndex: index })
      if (question.discussionSlide) {
        result.push({ type: "discussion", questionIndex: index })
      }
    })
    return result
  }, [quiz.questions])

  const currentSlide = slides[currentSlideIndex]
  const currentQuestion = quiz.questions[currentSlide.questionIndex]

  const handlePrevious = useCallback(() => {
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1))
  }, [])

  const handleNext = useCallback(() => {
    setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1))
  }, [slides.length])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      } else if (e.key === "ArrowLeft") {
        handlePrevious()
      } else if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault()
        handleNext()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose, handlePrevious, handleNext])

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      {/* Background */}
      <div className="fixed inset-0 -z-10 bg-orange-600">
        <Image
          className="pointer-events-none h-full w-full object-cover opacity-40"
          src={background}
          alt="background"
        />
      </div>

      {/* Header */}
      <div className="flex w-full items-center justify-between p-4">
        <div className="flex items-center gap-4">
          <div className="shadow-inset flex items-center rounded-md bg-white p-2 px-4 text-lg font-bold text-black">
            {currentSlide.questionIndex + 1} / {quiz.questions.length}
          </div>
          <span className="rounded-md bg-black/30 px-3 py-2 text-sm font-medium text-white">
            {currentSlide.type === "question" ? "Question" : "Discussion"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-white/80 sm:block">
            Use arrow keys or space to navigate
          </span>
          <Button
            className="bg-white px-4 text-black!"
            onClick={onClose}
          >
            Close Preview
          </Button>
        </div>
      </div>

      {/* Slide Content */}
      <div className="flex-1 overflow-auto">
        {currentSlide.type === "question" ? (
          <PreviewSlide type="question" question={currentQuestion} />
        ) : (
          <PreviewSlide
            type="discussion"
            discussion={currentQuestion.discussionSlide!}
          />
        )}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between bg-black/20 p-4">
        <Button
          className="bg-white px-6 text-black! disabled:opacity-50"
          onClick={handlePrevious}
          disabled={currentSlideIndex === 0}
        >
          Previous
        </Button>

        {/* Progress dots */}
        <div className="flex gap-1.5 overflow-x-auto px-4">
          {slides.map((slide, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlideIndex(index)}
              className={`h-3 min-w-3 rounded-full transition-all ${
                index === currentSlideIndex
                  ? "w-6 bg-white"
                  : slide.type === "discussion"
                    ? "w-3 bg-white/40"
                    : "w-3 bg-white/60"
              }`}
              title={`${slide.type === "question" ? "Question" : "Discussion"} ${slide.questionIndex + 1}`}
            />
          ))}
        </div>

        <Button
          className="bg-white px-6 text-black! disabled:opacity-50"
          onClick={handleNext}
          disabled={currentSlideIndex === slides.length - 1}
        >
          Next
        </Button>
      </div>
    </div>
  )
}

export default QuizPreviewModal
