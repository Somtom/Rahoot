"use client"

import { QuizzWithId } from "@rahoot/common/types/game"
import Button from "@rahoot/web/components/Button"
import Loader from "@rahoot/web/components/Loader"
import QuizPreviewModal from "@rahoot/web/components/preview/QuizPreviewModal"
import { useEditor } from "@rahoot/web/stores/editor"
import Link from "next/link"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

const EditorPage = () => {
  const { password, apiUrl } = useEditor()
  const [quizzes, setQuizzes] = useState<QuizzWithId[]>([])
  const [loading, setLoading] = useState(true)
  const [previewQuiz, setPreviewQuiz] = useState<QuizzWithId | null>(null)

  useEffect(() => {
    if (!apiUrl) return

    fetch(`${apiUrl}/api/quizzes`, {
      headers: {
        Authorization: `Bearer ${password}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setQuizzes(data)
        setLoading(false)
      })
      .catch(() => {
        toast.error("Failed to load quizzes")
        setLoading(false)
      })
  }, [apiUrl, password])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return

    try {
      const res = await fetch(`${apiUrl}/api/quizzes/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${password}`,
        },
      })

      if (res.ok) {
        setQuizzes(quizzes.filter((q) => q.id !== id))
        toast.success("Quiz deleted")
      } else {
        toast.error("Failed to delete quiz")
      }
    } catch {
      toast.error("Failed to delete quiz")
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader />
        <p className="mt-4 text-gray-600">Loading quizzes...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Your Quizzes</h1>
        <Link href="/editor/new">
          <Button className="bg-green-600 hover:bg-green-700">
            + Create New Quiz
          </Button>
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-gray-600">No quizzes yet. Create your first quiz!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="rounded-lg bg-white p-6 shadow transition-shadow hover:shadow-lg"
            >
              <h2 className="mb-2 text-xl font-bold text-gray-800">
                {quiz.subject}
              </h2>
              <p className="mb-4 text-gray-600">
                {quiz.questions.length} question{quiz.questions.length !== 1 && "s"}
              </p>
              <div className="flex gap-2">
                <Button
                  className="bg-purple-600 hover:bg-purple-700"
                  onClick={() => setPreviewQuiz(quiz)}
                  title="Preview quiz"
                >
                  Preview
                </Button>
                <Link href={`/editor/${quiz.id}`} className="flex-1">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Edit
                  </Button>
                </Link>
                <Button
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => handleDelete(quiz.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewQuiz && (
        <QuizPreviewModal
          quiz={previewQuiz}
          onClose={() => setPreviewQuiz(null)}
        />
      )}
    </div>
  )
}

export default EditorPage
