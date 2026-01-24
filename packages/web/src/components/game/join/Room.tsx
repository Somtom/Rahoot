import Button from "@rahoot/web/components/Button"
import Form from "@rahoot/web/components/Form"
import Input from "@rahoot/web/components/Input"
import { useEvent, useSocket } from "@rahoot/web/contexts/socketProvider"
import { usePlayerStore } from "@rahoot/web/stores/player"
import { useSearchParams } from "next/navigation"
import { KeyboardEvent, useEffect, useState } from "react"

const Room = () => {
  const { socket } = useSocket()
  const { join } = usePlayerStore()
  const searchParams = useSearchParams()
  const [invitation, setInvitation] = useState("")
  const [autoJoining, setAutoJoining] = useState(false)

  // Auto-fill and auto-join if code is in URL
  useEffect(() => {
    const code = searchParams.get("code")
    if (code && socket && !autoJoining) {
      setInvitation(code)
      setAutoJoining(true)
      socket.emit("player:join", code)
    }
  }, [searchParams, socket, autoJoining])

  const handleJoin = () => {
    socket?.emit("player:join", invitation)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      handleJoin()
    }
  }

  useEvent("game:successRoom", (gameId) => {
    join(gameId)
  })

  return (
    <Form>
      <Input
        value={invitation}
        onChange={(e) => setInvitation(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="PIN Code here"
      />
      <Button onClick={handleJoin} disabled={autoJoining}>
        {autoJoining ? "Joining..." : "Submit"}
      </Button>
    </Form>
  )
}

export default Room
