"use client"

import { createContext, PropsWithChildren, useContext, useState } from "react"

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

  const setAuth = (pwd: string, url: string) => {
    setPassword(pwd)
    setApiUrl(url)
    setIsAuth(true)
  }

  const logout = () => {
    setPassword("")
    setApiUrl(null)
    setIsAuth(false)
  }

  return (
    <EditorContext.Provider value={{ isAuth, password, apiUrl, setAuth, logout }}>
      {children}
    </EditorContext.Provider>
  )
}

export const useEditor = () => useContext(EditorContext)
