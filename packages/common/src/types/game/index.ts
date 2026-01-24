export type Player = {
  id: string
  clientId: string
  connected: boolean
  username: string
  points: number
}

export type Answer = {
  playerId: string
  answerId: number | number[]
  points: number
}

export type DiscussionSlide = {
  title: string
  content: string
  image?: string
}

export type Quizz = {
  subject: string
  questions: {
    question: string
    image?: string
    answers: string[]
    solution: number | number[]
    multiSelect?: boolean
    cooldown: number
    time: number
    discussionSlide?: DiscussionSlide
  }[]
}

export type QuizzWithId = Quizz & { id: string }

export type GameUpdateQuestion = {
  current: number
  total: number
}
