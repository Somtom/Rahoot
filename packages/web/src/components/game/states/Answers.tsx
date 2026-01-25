"use client"

import { CommonStatusDataMap } from "@rahoot/common/types/game/status"
import AnswerButton from "@rahoot/web/components/AnswerButton"
import Button from "@rahoot/web/components/Button"
import { useEvent, useSocket } from "@rahoot/web/contexts/socketProvider"
import { useSoundEffect } from "@rahoot/web/hooks/useSoundEffect"
import { usePlayerStore } from "@rahoot/web/stores/player"
import {
  ANSWERS_COLORS,
  ANSWERS_ICONS,
  SFX_ANSWERS_MUSIC,
  SFX_ANSWERS_SOUND,
} from "@rahoot/web/utils/constants"
import clsx from "clsx"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

type Props = {
  data: CommonStatusDataMap["SELECT_ANSWER"]
}

const Answers = ({
  data: { question, answers, image, time, totalPlayer, multiSelect },
}: Props) => {
  const { gameId }: { gameId?: string } = useParams()
  const { socket } = useSocket()
  const { player } = usePlayerStore()

  const [cooldown, setCooldown] = useState(time)
  const [totalAnswer, setTotalAnswer] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([])
  const [hasSubmitted, setHasSubmitted] = useState(false)

  const [sfxPop] = useSoundEffect(SFX_ANSWERS_SOUND, {
    volume: 0.1,
  })

  const [playMusic, { stop: stopMusic }] = useSoundEffect(SFX_ANSWERS_MUSIC, {
    volume: 0.2,
    interrupt: true,
    // @ts-expect-error - loop is a valid Howler option but not in use-sound types
    loop: true,
  })

  const handleAnswer = (answerKey: number) => () => {
    if (!player) {
      return
    }

    socket?.emit("player:selectedAnswer", {
      gameId,
      data: {
        answerKey,
      },
    })
    sfxPop()
  }

  const handleToggle = (answerKey: number) => {
    if (hasSubmitted) return

    setSelectedAnswers((prev) =>
      prev.includes(answerKey)
        ? prev.filter((k) => k !== answerKey)
        : [...prev, answerKey]
    )
    sfxPop()
  }

  const handleSubmit = () => {
    if (!player || selectedAnswers.length === 0 || hasSubmitted) {
      return
    }

    socket?.emit("player:selectedAnswer", {
      gameId,
      data: {
        answerKey: selectedAnswers,
      },
    })
    setHasSubmitted(true)
    sfxPop()
  }

  useEffect(() => {
    playMusic()

    return () => {
      stopMusic()
    }
  }, [playMusic])

  useEvent("game:cooldown", (sec) => {
    setCooldown(sec)
  })

  useEvent("game:playerAnswer", (count) => {
    setTotalAnswer(count)
    sfxPop()
  })

  return (
    <div className="flex h-full flex-1 flex-col justify-between">
      <div className="mx-auto inline-flex h-full w-full max-w-7xl flex-1 flex-col items-center justify-center gap-5">
        {multiSelect && !hasSubmitted && (
          <p className="rounded-full bg-yellow-500 px-4 py-2 text-lg font-bold text-white shadow-lg">
            Select all that apply
          </p>
        )}

        <h2 className="text-center text-2xl font-bold text-white drop-shadow-lg md:text-4xl lg:text-5xl">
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

      <div>
        <div className="mx-auto mb-4 flex w-full max-w-7xl justify-between gap-1 px-2 text-lg font-bold text-white md:text-xl">
          <div className="flex flex-col items-center rounded-full bg-black/40 px-4 text-lg font-bold">
            <span className="translate-y-1 text-sm">Time</span>
            <span>{cooldown}</span>
          </div>
          <div className="flex flex-col items-center rounded-full bg-black/40 px-4 text-lg font-bold">
            <span className="translate-y-1 text-sm">Answers</span>
            <span>
              {totalAnswer}/{totalPlayer}
            </span>
          </div>
        </div>

        <div className="mx-auto mb-4 grid w-full max-w-7xl grid-cols-2 gap-1 rounded-full px-2 text-lg font-bold text-white md:text-xl">
          {answers.map((answer, key) =>
            multiSelect ? (
              <AnswerButton
                key={key}
                className={clsx(
                  ANSWERS_COLORS[key],
                  selectedAnswers.includes(key) && "ring-4 ring-white ring-offset-2 ring-offset-transparent",
                  hasSubmitted && "opacity-70 cursor-not-allowed"
                )}
                icon={ANSWERS_ICONS[key]}
                onClick={() => handleToggle(key)}
                disabled={hasSubmitted}
              >
                <span className="flex items-center gap-2">
                  {selectedAnswers.includes(key) && (
                    <span className="flex h-6 w-6 items-center justify-center rounded bg-white text-black">
                      ✓
                    </span>
                  )}
                  {answer}
                </span>
              </AnswerButton>
            ) : (
              <AnswerButton
                key={key}
                className={clsx(ANSWERS_COLORS[key])}
                icon={ANSWERS_ICONS[key]}
                onClick={handleAnswer(key)}
              >
                {answer}
              </AnswerButton>
            )
          )}
        </div>

        {multiSelect && !hasSubmitted && (
          <div className="mx-auto mb-4 flex w-full max-w-7xl justify-center px-2">
            <Button
              onClick={handleSubmit}
              disabled={selectedAnswers.length === 0}
              className={clsx(
                "px-8 py-3 text-xl",
                selectedAnswers.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              )}
            >
              Submit ({selectedAnswers.length} selected)
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Answers
