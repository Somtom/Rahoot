"use client"

import { QuizzWithId } from "@rahoot/common/types/game"
import Loader from "@rahoot/web/components/Loader"
import QuizEditor from "@rahoot/web/components/editor/QuizEditor"
import { useEditor } from "@rahoot/web/stores/editor"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

const EditQuizPage = () => {
  const { quizId } = useParams<{ quizId: string }>()
  const { password, apiUrl } = useEditor()
  const router = useRouter()
  const [quiz, setQuiz] = useState<QuizzWithId | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!apiUrl || !quizId) return

    fetch(`${apiUrl}/api/quizzes/${quizId}`, {
      headers: {
        Authorization: `Bearer ${password}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Quiz not found")
        }
        return res.json()
      })
      .then((data) => {
        setQuiz(data)
        setLoading(false)
      })
      .catch(() => {
        toast.error("Failed to load quiz")
        router.push("/editor")
      })
  }, [apiUrl, password, quizId, router])

  if (loading || !quiz) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader />
        <p className="mt-4 text-gray-600">Loading quiz...</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-gray-800">Edit Quiz</h1>
      <QuizEditor initialQuiz={quiz} />
    </div>
  )
}

export default EditQuizPage
