// FR-36: Ask Adda. The AI answers if there is a key in .env. If not, or if it fails, the simple helper answers.
import { Router } from 'express'
import { AppError } from '../errors.js'
import { checkBody, z } from '../middleware/validate.js'
import { aiIsOn, askAi } from '../services/askAi.js'
import { askSimple } from '../services/askSimple.js'
import { getCafeFacts } from '../services/cafeFacts.js'

const router = Router()

// ---------- LIMIT ----------
// Every AI answer costs a little money, and this page needs no login.
// So one computer can ask 20 questions in 10 minutes. The list is in memory: a restart empties it.
const MAX_QUESTIONS = 20
const LIMIT_MINUTES = 10
const askedAt = new Map() // IP address -> the times of its last questions

function limitQuestions(req, res, next) {
  const oldest = Date.now() - LIMIT_MINUTES * 60 * 1000
  // Forget old questions of everybody, so the list cannot grow forever
  for (const [ip, times] of askedAt) {
    const recent = times.filter((time) => time > oldest)
    if (recent.length > 0) askedAt.set(ip, recent)
    else askedAt.delete(ip)
  }
  const mine = askedAt.get(req.ip) ?? []
  if (mine.length >= MAX_QUESTIONS) throw new AppError(429, 'That is a lot of questions. Wait a few minutes, then ask again.')
  askedAt.set(req.ip, [...mine, Date.now()])
  next()
}

// ---------- QUESTION ----------

const QUESTION_LENGTH = 500
const MAX_HISTORY = 9 // the AI reads only the last 9 messages of the chat

const chat = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant'], 'This chat cannot be read. Start again.'),
    text: z.string('Write a question first.').trim().min(1, 'Write a question first.').max(4000, 'This chat is too long. Start again.'),
  }), 'Write a question first.').min(1, 'Write a question first.').max(100, 'This chat is too long. Start again.'),
})

router.post('/', checkBody(chat), limitQuestions, async (req, res) => {
  const question = req.body.messages.at(-1)
  if (question.role !== 'user') throw new AppError(400, 'Write a question first.')
  if (question.text.length > QUESTION_LENGTH) throw new AppError(400, `A question can have ${QUESTION_LENGTH} letters at most.`)

  // Keep only the newest messages. The AI needs a user message as the first one.
  let messages = req.body.messages.slice(-MAX_HISTORY)
  messages = messages.slice(messages.findIndex((message) => message.role === 'user'))

  const facts = await getCafeFacts()
  if (aiIsOn()) {
    try {
      return res.json({ answer: await askAi(messages, facts), by: 'ai' })
    } catch (error) {
      // Wrong key, no internet, no credit: the visitor still gets an answer below
      console.error('Ask Adda: the AI did not answer.', error.message)
    }
  }
  res.json({ answer: askSimple(question.text, facts), by: 'simple' })
})

export default router
