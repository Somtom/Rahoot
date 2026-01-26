"use client"

import { CommonStatusDataMap } from "@rahoot/common/types/game/status"
import QuestionHeader from "@rahoot/web/components/game/QuestionHeader"
import { useSoundEffect } from "@rahoot/web/hooks/useSoundEffect"
import { SFX_SHOW_SOUND } from "@rahoot/web/utils/constants"
import { useEffect } from "react"

type Props = {
  data: CommonStatusDataMap["SHOW_QUESTION"]
}

const Question = ({ data: { question, image, cooldown, multiSelect } }: Props) => {
  const [sfxShow] = useSoundEffect(SFX_SHOW_SOUND, { volume: 0.5 })

  useEffect(() => {
    sfxShow()
  }, [sfxShow])

  return (
    <section className="relative mx-auto flex h-full w-[95%] flex-1 flex-col items-center px-4">
      <QuestionHeader
        question={question}
        image={image}
        multiSelect={multiSelect}
        animate
      />
      <div
        className="bg-primary mb-20 h-4 self-start justify-self-end rounded-full"
        style={{ animation: `progressBar ${cooldown}s linear forwards` }}
      ></div>
    </section>
  )
}

export default Question
