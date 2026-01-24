"use client"

import { DiscussionSlide, Quizz } from "@rahoot/common/types/game"
import DiscussionEditor from "@rahoot/web/components/editor/DiscussionEditor"
import { ANSWERS_COLORS } from "@rahoot/web/utils/constants"
import clsx from "clsx"
import { useState } from "react"

type Question = Quizz["questions"][number]

type Props = {
  index: number
  question: Question
  totalQuestions: number
  onChange: (question: Question) => void
  onDelete: () => void
  onMove: (direction: "up" | "down") => void
}

const TIME_OPTIONS = [10, 15, 20, 30, 45, 60]
const COOLDOWN_OPTIONS = [3, 5, 10]

const QuestionEditor = ({
  index,
  question,
  totalQuestions,
  onChange,
  onDelete,
  onMove,
}: Props) => {
  const [showDiscussion, setShowDiscussion] = useState(!!question.discussionSlide)

  const isMultiSelect = question.multiSelect ?? false
  const solutionArray = Array.isArray(question.solution)
    ? question.solution
    : [question.solution]

  const handleAnswerChange = (answerIndex: number, value: string) => {
    const newAnswers = [...question.answers]
    newAnswers[answerIndex] = value
    onChange({ ...question, answers: newAnswers })
  }

  const handleSingleAnswerSelect = (answerIndex: number) => {
    onChange({ ...question, solution: answerIndex })
  }

  const handleMultiAnswerToggle = (answerIndex: number) => {
    const currentSolutions = Array.isArray(question.solution)
      ? question.solution
      : [question.solution]

    let newSolutions: number[]
    if (currentSolutions.includes(answerIndex)) {
      newSolutions = currentSolutions.filter((s) => s !== answerIndex)
    } else {
      newSolutions = [...currentSolutions, answerIndex].sort((a, b) => a - b)
    }

    // Ensure at least one answer is selected
    if (newSolutions.length === 0) {
      newSolutions = [answerIndex]
    }

    onChange({ ...question, solution: newSolutions })
  }

  const handleMultiSelectToggle = () => {
    if (isMultiSelect) {
      // Switching to single-select: take first selected answer
      const firstSolution = Array.isArray(question.solution)
        ? question.solution[0] ?? 0
        : question.solution
      onChange({
        ...question,
        multiSelect: undefined,
        solution: firstSolution,
      })
    } else {
      // Switching to multi-select: convert solution to array
      const solutionAsArray = Array.isArray(question.solution)
        ? question.solution
        : [question.solution]
      onChange({
        ...question,
        multiSelect: true,
        solution: solutionAsArray,
      })
    }
  }

  const handleDiscussionToggle = () => {
    if (showDiscussion) {
      const { discussionSlide, ...rest } = question
      onChange(rest)
      setShowDiscussion(false)
    } else {
      onChange({
        ...question,
        discussionSlide: {
          title: "",
          content: "",
        },
      })
      setShowDiscussion(true)
    }
  }

  const handleDiscussionChange = (discussion: DiscussionSlide) => {
    onChange({ ...question, discussionSlide: discussion })
  }

  return (
    <div className="rounded-lg bg-white shadow">
      {/* Question Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-gray-700">
            Question {index + 1}
          </span>
          {isMultiSelect && (
            <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
              Multi-select
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onMove("up")}
            disabled={index === 0}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
            title="Move up"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          </button>
          <button
            onClick={() => onMove("down")}
            disabled={index === totalQuestions - 1}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"
            title="Move down"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <button
            onClick={onDelete}
            className="rounded p-1 text-red-500 hover:bg-red-50"
            title="Delete question"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-4 p-6">
        {/* Question Text */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Question
          </label>
          <input
            type="text"
            value={question.question}
            onChange={(e) => onChange({ ...question, question: e.target.value })}
            placeholder="Enter your question..."
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Image URL */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Image URL (optional)
          </label>
          <input
            type="text"
            value={question.image || ""}
            onChange={(e) =>
              onChange({ ...question, image: e.target.value || undefined })
            }
            placeholder="https://example.com/image.jpg"
            className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Multi-select Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleMultiSelectToggle}
            className={clsx(
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
              isMultiSelect ? "bg-yellow-500" : "bg-gray-300"
            )}
          >
            <span
              className={clsx(
                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                isMultiSelect ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
          <span className="text-sm font-medium text-gray-700">
            Multi-select question
          </span>
          {isMultiSelect && (
            <span className="text-xs text-gray-500">
              (Players must select all correct answers)
            </span>
          )}
        </div>

        {/* Answers */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {isMultiSelect
              ? "Answers (check all correct answers)"
              : "Answers (select the correct one)"}
          </label>
          <div className="grid gap-2 md:grid-cols-2">
            {[0, 1, 2, 3].map((answerIndex) => (
              <div key={answerIndex} className="flex items-center gap-2">
                {isMultiSelect ? (
                  <input
                    type="checkbox"
                    checked={solutionArray.includes(answerIndex)}
                    onChange={() => handleMultiAnswerToggle(answerIndex)}
                    className="h-5 w-5 rounded text-green-600"
                  />
                ) : (
                  <input
                    type="radio"
                    name={`correct-${index}`}
                    checked={question.solution === answerIndex}
                    onChange={() => handleSingleAnswerSelect(answerIndex)}
                    className="h-5 w-5 text-green-600"
                  />
                )}
                <input
                  type="text"
                  value={question.answers[answerIndex] || ""}
                  onChange={(e) => handleAnswerChange(answerIndex, e.target.value)}
                  placeholder={`Answer ${answerIndex + 1}`}
                  className={clsx(
                    "flex-1 rounded-lg border-2 px-3 py-2 focus:outline-none",
                    solutionArray.includes(answerIndex)
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200"
                  )}
                />
              </div>
            ))}
          </div>
          {isMultiSelect && solutionArray.length < 2 && (
            <p className="mt-2 text-sm text-orange-600">
              Multi-select questions should have at least 2 correct answers
            </p>
          )}
        </div>

        {/* Time and Cooldown */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Time to answer (seconds)
            </label>
            <select
              value={question.time}
              onChange={(e) => onChange({ ...question, time: Number(e.target.value) })}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            >
              {TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t} seconds
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Cooldown before answers (seconds)
            </label>
            <select
              value={question.cooldown}
              onChange={(e) =>
                onChange({ ...question, cooldown: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            >
              {COOLDOWN_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c} seconds
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Discussion Slide Toggle */}
        <div className="border-t border-gray-200 pt-4">
          <button
            onClick={handleDiscussionToggle}
            className={clsx(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              showDiscussion
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            )}
          >
            <svg
              className={clsx("h-5 w-5 transition-transform", showDiscussion && "rotate-90")}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {showDiscussion ? "Discussion slide enabled" : "Add discussion slide"}
          </button>

          {showDiscussion && question.discussionSlide && (
            <div className="mt-4">
              <DiscussionEditor
                discussion={question.discussionSlide}
                onChange={handleDiscussionChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default QuestionEditor
