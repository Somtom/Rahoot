import { Server } from "@rahoot/common/types/game/socket"
import { inviteCodeValidator } from "@rahoot/common/validators/auth"
import env from "@rahoot/socket/env"
import Config, { getConfigPath } from "@rahoot/socket/services/config"
import Game from "@rahoot/socket/services/game"
import Registry from "@rahoot/socket/services/registry"
import { withGame } from "@rahoot/socket/utils/game"
import express from "express"
import { createServer } from "http"
import { Server as ServerIO } from "socket.io"

// Create Express app for REST API
const app = express()
app.use(express.json())

// CORS middleware for REST API - allow all origins (local network app)
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin || "*")
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization")
  if (req.method === "OPTIONS") {
    return res.sendStatus(200)
  }
  next()
})

// Serve static images from config/images folder
app.use("/images", express.static(getConfigPath("images")))

// Auth middleware - checks manager password
const authMiddleware = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  const authHeader = req.headers.authorization
  if (!authHeader) {
    return res.status(401).json({ error: "Authorization header required" })
  }
  const password = authHeader.replace("Bearer ", "")
  const config = Config.game()
  if (password !== config.managerPassword) {
    return res.status(403).json({ error: "Invalid password" })
  }
  next()
}

// REST API routes for quiz editor
app.get("/api/quizzes", authMiddleware, (req, res) => {
  try {
    const quizzes = Config.quizz()
    res.json(quizzes)
  } catch (error) {
    res.status(500).json({ error: "Failed to load quizzes" })
  }
})

app.get("/api/quizzes/:id", authMiddleware, (req, res) => {
  try {
    const id = req.params.id as string
    const quizzes = Config.quizz()
    const quiz = quizzes.find((q) => q.id === id)
    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" })
    }
    res.json(quiz)
  } catch (error) {
    res.status(500).json({ error: "Failed to load quiz" })
  }
})

app.post("/api/quizzes", authMiddleware, (req, res) => {
  try {
    const quiz = req.body
    if (!quiz.subject || !quiz.questions) {
      return res.status(400).json({ error: "Subject and questions required" })
    }
    const id = Config.saveQuizz(quiz)
    res.status(201).json({ id, ...quiz })
  } catch (error) {
    res.status(500).json({ error: "Failed to create quiz" })
  }
})

app.put("/api/quizzes/:id", authMiddleware, (req, res) => {
  try {
    const id = req.params.id as string
    const quiz = req.body
    if (!quiz.subject || !quiz.questions) {
      return res.status(400).json({ error: "Subject and questions required" })
    }
    Config.updateQuizz(id, quiz)
    res.json({ id, ...quiz })
  } catch (error) {
    res.status(500).json({ error: "Failed to update quiz" })
  }
})

app.delete("/api/quizzes/:id", authMiddleware, (req, res) => {
  try {
    const id = req.params.id as string
    Config.deleteQuizz(id)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: "Failed to delete quiz" })
  }
})

// Create HTTP server
const httpServer = createServer(app)

const io: Server = new ServerIO(httpServer, {
  cors: {
    origin: true, // Allow all origins (local network app, password-protected)
  },
})
Config.init()

const registry = Registry.getInstance()
const port = 3001

console.log(`Socket server running on port ${port}`)
console.log(`REST API available at http://localhost:${port}/api/quizzes`)
console.log(`Static images served from ${getConfigPath("images")}`)
httpServer.listen(Number(port))

io.on("connection", (socket) => {
  console.log(
    `A user connected: socketId: ${socket.id}, clientId: ${socket.handshake.auth.clientId}`
  )

  socket.on("player:reconnect", ({ gameId }) => {
    const game = registry.getPlayerGame(gameId, socket.handshake.auth.clientId)

    if (game) {
      game.reconnect(socket)

      return
    }

    socket.emit("game:reset", "Game not found")
  })

  socket.on("manager:reconnect", ({ gameId }) => {
    const game = registry.getManagerGame(gameId, socket.handshake.auth.clientId)

    if (game) {
      game.reconnect(socket)

      return
    }

    socket.emit("game:reset", "Game expired")
  })

  socket.on("manager:auth", (password) => {
    try {
      const config = Config.game()

      if (password !== config.managerPassword) {
        socket.emit("manager:errorMessage", "Invalid password")

        return
      }

      socket.emit("manager:quizzList", Config.quizz())
    } catch (error) {
      console.error("Failed to read game config:", error)
      socket.emit("manager:errorMessage", "Failed to read game config")
    }
  })

  socket.on("game:create", (quizzId) => {
    const quizzList = Config.quizz()
    const quizz = quizzList.find((q) => q.id === quizzId)

    if (!quizz) {
      socket.emit("game:errorMessage", "Quizz not found")

      return
    }

    const game = new Game(io, socket, quizz)
    registry.addGame(game)
  })

  socket.on("player:join", (inviteCode) => {
    const result = inviteCodeValidator.safeParse(inviteCode)

    if (result.error) {
      socket.emit("game:errorMessage", result.error.issues[0].message)

      return
    }

    const game = registry.getGameByInviteCode(inviteCode)

    if (!game) {
      socket.emit("game:errorMessage", "Game not found")

      return
    }

    socket.emit("game:successRoom", game.gameId)
  })

  socket.on("player:login", ({ gameId, data }) =>
    withGame(gameId, socket, (game) => game.join(socket, data.username))
  )

  socket.on("manager:kickPlayer", ({ gameId, playerId }) =>
    withGame(gameId, socket, (game) => game.kickPlayer(socket, playerId))
  )

  socket.on("manager:startGame", ({ gameId }) =>
    withGame(gameId, socket, (game) => game.start(socket))
  )

  socket.on("player:selectedAnswer", ({ gameId, data }) =>
    withGame(gameId, socket, (game) =>
      game.selectAnswer(socket, data.answerKey)
    )
  )

  socket.on("manager:abortQuiz", ({ gameId }) =>
    withGame(gameId, socket, (game) => game.abortRound(socket))
  )

  socket.on("manager:nextQuestion", ({ gameId }) =>
    withGame(gameId, socket, (game) => game.nextRound(socket))
  )

  socket.on("manager:showLeaderboard", ({ gameId }) =>
    withGame(gameId, socket, (game) => game.showLeaderboard())
  )

  socket.on("manager:showDiscussion", ({ gameId }) =>
    withGame(gameId, socket, (game) => game.showDiscussion())
  )

  socket.on("disconnect", () => {
    console.log(`A user disconnected : ${socket.id}`)

    const managerGame = registry.getGameByManagerSocketId(socket.id)

    if (managerGame) {
      managerGame.manager.connected = false
      registry.markGameAsEmpty(managerGame)

      if (!managerGame.started) {
        console.log("Reset game (manager disconnected)")
        managerGame.abortCooldown()
        io.to(managerGame.gameId).emit("game:reset", "Manager disconnected")
        registry.removeGame(managerGame.gameId)

        return
      }
    }

    const game = registry.getGameByPlayerSocketId(socket.id)

    if (!game) {
      return
    }

    const player = game.players.find((p) => p.id === socket.id)

    if (!player) {
      return
    }

    // Mark player as disconnected (even before game starts)
    player.connected = false
    io.to(game.gameId).emit("game:totalPlayers", game.players.length)

    if (!game.started) {
      // Give player 10 seconds to reconnect before removing them
      console.log(`Player ${player.username} disconnected, waiting for reconnect...`)

      setTimeout(() => {
        // Check if player is still disconnected
        const currentPlayer = game.players.find((p) => p.clientId === player.clientId)
        if (currentPlayer && !currentPlayer.connected) {
          game.players = game.players.filter((p) => p.clientId !== player.clientId)
          io.to(game.manager.id).emit("manager:removePlayer", currentPlayer.id)
          io.to(game.gameId).emit("game:totalPlayers", game.players.length)
          console.log(`Removed player ${player.username} from game ${game.gameId} (reconnect timeout)`)
        }
      }, 10000)

      return
    }
  })
})

process.on("SIGINT", () => {
  Registry.getInstance().cleanup()
  process.exit(0)
})

process.on("SIGTERM", () => {
  Registry.getInstance().cleanup()
  process.exit(0)
})
