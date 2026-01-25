"use client"

import { createContext, PropsWithChildren, useContext, useEffect, useState } from "react"

const STORAGE_KEY = "rahoot-editor-auth"

type EditorContextType = {
  isAuth: boolean
  password: string
  apiUrl: string | null
  setAuth: (password: string, apiUrl: string) => void
  logout: () => void
}

const EditorContext = createContext<EditorContextType>({
  isAuth: false,
  password: "",
  apiUrl: null,
  setAuth: () => {},
  logout: () => {},
})

export const EditorProvider = ({ children }: PropsWithChildren) => {
  const [isAuth, setIsAuth] = useState(false)
  const [password, setPassword] = useState("")
  const [apiUrl, setApiUrl] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load from sessionStorage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const { password: pwd, apiUrl: url } = JSON.parse(stored)
        if (pwd && url) {
          setPassword(pwd)
          setApiUrl(url)
          setIsAuth(true)
        }
      } catch {
        sessionStorage.removeItem(STORAGE_KEY)
      }
    }
    setIsLoaded(true)
  }, [])

  const setAuth = (pwd: string, url: string) => {
    setPassword(pwd)
    setApiUrl(url)
    setIsAuth(true)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ password: pwd, apiUrl: url }))
  }

  const logout = () => {
    setPassword("")
    setApiUrl(null)
    setIsAuth(false)
    sessionStorage.removeItem(STORAGE_KEY)
  }

  // Don't render children until we've checked sessionStorage
  if (!isLoaded) {
    return null
  }

  return (
    <EditorContext.Provider value={{ isAuth, password, apiUrl, setAuth, logout }}>
      {children}
    </EditorContext.Provider>
  )
}

export const useEditor = () => useContext(EditorContext)
