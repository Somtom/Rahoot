"use client"

type Props = {
  question: string
  image?: string
  multiSelect?: boolean
  animate?: boolean
}

const QuestionHeader = ({ question, image, multiSelect, animate = false }: Props) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5">
      {multiSelect && (
        <p className="rounded-full bg-yellow-500 px-4 py-2 text-lg font-bold text-white shadow-lg">
          Multiple Choice
        </p>
      )}
      <h2
        className={`text-center text-2xl font-bold text-white drop-shadow-lg md:text-3xl lg:text-4xl xl:text-5xl ${animate ? "anim-show" : ""}`}
      >
        {question}
      </h2>

      {Boolean(image) && (
        <img
          alt={question}
          src={image}
          className="m-4 h-full max-h-[400px] min-h-[200px] w-auto rounded-md"
        />
      )}
    </div>
  )
}

export default QuestionHeader
