"use client"

import { createContext, PropsWithChildren, useContext, useEffect, useState } from "react"

const STORAGE_KEY = "rahoot-sound-enabled"

type SoundContextType = {
  soundEnabled: boolean
  toggleSound: () => void
}

const SoundContext = createContext<SoundContextType>({
  soundEnabled: true,
  toggleSound: () => {},
})

export const SoundProvider = ({ children }: PropsWithChildren) => {
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored !== null) {
      setSoundEnabled(stored === "true")
    }
    setIsLoaded(true)
  }, [])

  const toggleSound = () => {
    const newValue = !soundEnabled
    setSoundEnabled(newValue)
    localStorage.setItem(STORAGE_KEY, String(newValue))
  }

  if (!isLoaded) {
    return null
  }

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound }}>
      {children}
    </SoundContext.Provider>
  )
}

export const useSound = () => useContext(SoundContext)
