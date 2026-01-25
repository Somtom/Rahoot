"use client"

import { useSound } from "@rahoot/web/stores/sound"
import useLibSound from "use-sound"
import { useCallback } from "react"

type UseSoundOptions = Parameters<typeof useLibSound>[1]

export const useSoundEffect = (src: string, options?: UseSoundOptions) => {
  const { soundEnabled } = useSound()
  const [play, exposedData] = useLibSound(src, {
    ...options,
    volume: soundEnabled ? (options?.volume ?? 1) : 0,
  })

  const wrappedPlay = useCallback(() => {
    if (soundEnabled) {
      play()
    }
  }, [soundEnabled, play])

  return [wrappedPlay, exposedData] as const
}
