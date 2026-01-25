"use client"

import { Quizz } from "@rahoot/common/types/game"
import Button from "@rahoot/web/components/Button"
import QuestionEditor from "@rahoot/web/components/editor/QuestionEditor"
import QuizPreviewModal from "@rahoot/web/components/preview/QuizPreviewModal"
import { useEditor } from "@rahoot/web/stores/editor"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"

type Question = Quizz["questions"][number]

type Props = {
  initialQuiz?: Quizz & { id?: string }
  isNew?: boolean
}

const defaultQuestion: Question = {
  question: "",
  answers: ["", "", "", ""],
  solution: 0,
  cooldown: 5,
  time: 20,
}

const QuizEditor = ({ initialQuiz, isNew = false }: Props) => {
  const { password, apiUrl } = useEditor()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const [subject, setSubject] = useState(initialQuiz?.subject || "")
  const [questions, setQuestions] = useState<Question[]>(
    initialQuiz?.questions || [{ ...defaultQuestion }]
  )

  const handleQuestionChange = (index: number, question: Question) => {
    const newQuestions = [...questions]
    newQuestions[index] = question
    setQuestions(newQuestions)
  }

  const handleAddQuestion = () => {
    setQuestions([...questions, { ...defaultQuestion, answers: ["", "", "", ""] }])
  }

  const handleDeleteQuestion = (index: number) => {
    if (questions.length === 1) {
      toast.error("Quiz must have at least one question")
      return
    }
    const newQuestions = questions.filter((_, i) => i !== index)
    setQuestions(newQuestions)
  }

  const handleMoveQuestion = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1
    if (newIndex < 0 || newIndex >= questions.length) return

    const newQuestions = [...questions]
    const temp = newQuestions[index]
    newQuestions[index] = newQuestions[newIndex]
    newQuestions[newIndex] = temp
    setQuestions(newQuestions)
  }

  const handleSave = async () => {
    if (!subject.trim()) {
      toast.error("Please enter a quiz title")
      return
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.question.trim()) {
        toast.error(`Question ${i + 1} is empty`)
        return
      }
      const nonEmptyAnswers = q.answers.filter((a) => a.trim())
      if (nonEmptyAnswers.length < 2) {
        toast.error(`Question ${i + 1} needs at least 2 answers`)
        return
      }
      // Validate correct answers exist
      const solutionIndices = Array.isArray(q.solution) ? q.solution : [q.solution]
      const hasValidCorrectAnswer = solutionIndices.every(
        (idx) => q.answers[idx]?.trim()
      )
      if (!hasValidCorrectAnswer) {
        toast.error(`Question ${i + 1} has no correct answer selected`)
        return
      }
    }

    setSaving(true)
    try {
      const quiz: Quizz = {
        subject,
        questions: questions.map((q) => {
          const filteredAnswers = q.answers.filter((a) => a.trim())
          const maxIndex = filteredAnswers.length - 1

          // Adjust solution indices if needed after filtering empty answers
          let adjustedSolution: number | number[]
          if (Array.isArray(q.solution)) {
            adjustedSolution = q.solution
              .filter((idx) => q.answers[idx]?.trim())
              .map((idx) => Math.min(idx, maxIndex))
          } else {
            adjustedSolution = Math.min(q.solution, maxIndex)
          }

          return {
            ...q,
            answers: filteredAnswers,
            solution: adjustedSolution,
          }
        }),
      }

      const url = isNew
        ? `${apiUrl}/api/quizzes`
        : `${apiUrl}/api/quizzes/${initialQuiz?.id}`

      const res = await fetch(url, {
        method: isNew ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${password}`,
        },
        body: JSON.stringify(quiz),
      })

      if (res.ok) {
        toast.success(isNew ? "Quiz created!" : "Quiz saved!")
        router.push("/editor")
      } else {
        toast.error("Failed to save quiz")
      }
    } catch {
      toast.error("Failed to save quiz")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Quiz Title */}
      <div className="rounded-lg bg-white p-6 shadow">
        <label className="mb-2 block text-lg font-bold text-gray-800">
          Quiz Title
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter quiz title..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-xl focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((question, index) => (
          <QuestionEditor
            key={index}
            index={index}
            question={question}
            totalQuestions={questions.length}
            onChange={(q) => handleQuestionChange(index, q)}
            onDelete={() => handleDeleteQuestion(index)}
            onMove={(dir) => handleMoveQuestion(index, dir)}
          />
        ))}
      </div>

      {/* Add Question Button */}
      <button
        onClick={handleAddQuestion}
        className="w-full rounded-lg border-2 border-dashed border-gray-300 py-4 text-gray-500 transition-colors hover:border-blue-500 hover:text-blue-500"
      >
        + Add Question
      </button>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Button
          className="bg-purple-600 hover:bg-purple-700"
          onClick={() => setShowPreview(true)}
          disabled={questions.length === 0 || !questions[0].question}
        >
          Preview
        </Button>
        <Button
          className="bg-gray-500 hover:bg-gray-600"
          onClick={() => router.push("/editor")}
        >
          Cancel
        </Button>
        <Button
          className="bg-green-600 hover:bg-green-700"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : isNew ? "Create Quiz" : "Save Changes"}
        </Button>
      </div>

      {showPreview && (
        <QuizPreviewModal
          quiz={{ subject: subject || "Untitled Quiz", questions }}
          onClose={() => setShowPreview(false)}
        />
      )}
    </div>
  )
}

export default QuizEditor
