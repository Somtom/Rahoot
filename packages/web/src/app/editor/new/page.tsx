"use client"

import QuizEditor from "@rahoot/web/components/editor/QuizEditor"

const NewQuizPage = () => {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-gray-800">Create New Quiz</h1>
      <QuizEditor isNew />
    </div>
  )
}

export default NewQuizPage
