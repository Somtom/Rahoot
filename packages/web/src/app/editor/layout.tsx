"use client"

import logo from "@rahoot/web/assets/logo.svg"
import Button from "@rahoot/web/components/Button"
import Form from "@rahoot/web/components/Form"
import Input from "@rahoot/web/components/Input"
import Loader from "@rahoot/web/components/Loader"
import { EditorProvider, useEditor } from "@rahoot/web/stores/editor"
import Image from "next/image"
import Link from "next/link"
import { PropsWithChildren, useEffect, useState } from "react"
import toast from "react-hot-toast"

const EditorAuth = ({ children }: PropsWithChildren) => {
  const { isAuth, setAuth } = useEditor()
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [apiUrl, setApiUrl] = useState<string | null>(null)

  useEffect(() => {
    // Get socket URL to construct API URL
    fetch("/socket")
      .then((res) => res.json())
      .then((data) => {
        setApiUrl(data.url)
      })
  }, [])

  const handleSubmit = async () => {
    if (!apiUrl) return

    setLoading(true)
    try {
      const res = await fetch(`${apiUrl}/api/quizzes`, {
        headers: {
          Authorization: `Bearer ${password}`,
        },
      })

      if (res.ok) {
        setAuth(password, apiUrl)
      } else {
        toast.error("Invalid password")
      }
    } catch {
      toast.error("Failed to connect to server")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSubmit()
    }
  }

  if (!apiUrl) {
    return (
      <section className="relative flex min-h-screen flex-col items-center justify-center">
        <div className="absolute h-full w-full overflow-hidden">
          <div className="bg-primary/15 absolute -top-[15vmin] -left-[15vmin] min-h-[75vmin] min-w-[75vmin] rounded-full"></div>
          <div className="bg-primary/15 absolute -right-[15vmin] -bottom-[15vmin] min-h-[75vmin] min-w-[75vmin] rotate-45"></div>
        </div>
        <Image src={logo} className="mb-6 h-32" alt="logo" />
        <Loader className="h-23" />
        <h2 className="mt-2 text-center text-2xl font-bold text-white drop-shadow-lg md:text-3xl">
          Loading...
        </h2>
      </section>
    )
  }

  if (!isAuth) {
    return (
      <section className="relative flex min-h-screen flex-col items-center justify-center">
        <div className="absolute h-full w-full overflow-hidden">
          <div className="bg-primary/15 absolute -top-[15vmin] -left-[15vmin] min-h-[75vmin] min-w-[75vmin] rounded-full"></div>
          <div className="bg-primary/15 absolute -right-[15vmin] -bottom-[15vmin] min-h-[75vmin] min-w-[75vmin] rotate-45"></div>
        </div>
        <Image src={logo} className="mb-6 h-32" alt="logo" />
        <Form>
          <Input
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Manager password"
            disabled={loading}
          />
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Loading..." : "Login to Editor"}
          </Button>
        </Form>
      </section>
    )
  }

  return <>{children}</>
}

const EditorLayout = ({ children }: PropsWithChildren) => {
  return (
    <EditorProvider>
      <EditorAuth>
        <div className="min-h-screen bg-gray-100">
          <header className="bg-primary shadow-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
              <Link href="/editor" className="flex items-center gap-3">
                <Image src={logo} className="h-10" alt="logo" />
                <span className="text-xl font-bold text-white">Quiz Editor</span>
              </Link>
              <Link href="/manager">
                <Button className="bg-white text-gray-800">
                  Back to Game
                </Button>
              </Link>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
        </div>
      </EditorAuth>
    </EditorProvider>
  )
}

export default EditorLayout
