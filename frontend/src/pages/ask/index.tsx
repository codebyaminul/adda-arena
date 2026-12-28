// FR-36: Ask Adda, a chat that answers questions about the café and suggests a game.
// The chat is only kept on this page. It is gone after a refresh.
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '../../components/shared/Button'
import { inputStyle } from '../../components/shared/Field'
import { ErrorNote } from '../../components/shared/Notice'
import { api, errorText } from '../../services/api'

export const Route = createFileRoute('/ask/')({ component: Page })

type Line = { role: 'user' | 'assistant'; text: string; by?: 'ai' | 'simple' }

const examples = [
  'Which slots are free tomorrow?',
  'How much is a PC seat?',
  'What do I get back if I cancel?',
  'আজ কী খেলব?', // "What shall I play today?"
]

function Page() {
  const [lines, setLines] = useState<Line[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [waiting, setWaiting] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  // Bring the newest line into view, but do not move the page before the first question
  useEffect(() => {
    if (lines.length > 0) end.current?.scrollIntoView({ block: 'nearest' })
  }, [lines, waiting])

  async function ask(question: string) {
    if (waiting) return
    if (!question.trim()) return setError('Write a question first.')
    const chat: Line[] = [...lines, { role: 'user', text: question.trim() }]
    setLines(chat)
    setText('')
    setError('')
    setWaiting(true)
    try {
      // The server has no memory of the chat, so we send the last lines with every question
      const messages = chat.slice(-9).map((line) => ({ role: line.role, text: line.text.slice(0, 2000) }))
      const { answer, by } = await api.post<{ answer: string; by: 'ai' | 'simple' }>('/ask', { messages })
      setLines([...chat, { role: 'assistant', text: answer, by }])
    } catch (problem) {
      // Take the question out of the chat and put it back in the box, so the person can send it again
      setLines(lines)
      setText(question)
      setError(errorText(problem))
    } finally {
      setWaiting(false)
    }
  }

  function send(event: FormEvent) {
    event.preventDefault()
    ask(text)
  }

  return (
    <div className="page-x py-12">
      <div className="max-w-[760px]">
        <h1>Ask Adda</h1>
        <p className="mt-4 mb-6">Ask about prices, refunds, free slots or what to play. English and Bangla both work.</p>

        <div className="mb-8 flex flex-wrap gap-2">
          {examples.map((example) => (
            <Button key={example} look="plain" disabled={waiting} onClick={() => ask(example)}>{example}</Button>
          ))}
        </div>

        <ul aria-live="polite" className="space-y-5">
          {lines.map((line, number) => (
            <li key={number} className={`flex flex-col ${line.role === 'user' ? 'items-end' : 'items-start'}`}>
              <p className={`max-w-[92%] rounded-panel px-4 py-3 wrap-anywhere whitespace-pre-line ${line.role === 'user' ? 'bg-brand' : 'bg-haze'}`}>{line.text}</p>
              {line.by && <span className="mt-1 text-base text-dusk">{line.by === 'ai' ? 'AI answer' : 'Simple helper, AI is off'}</span>}
            </li>
          ))}
        </ul>
        {waiting && <p role="status" className="mt-4 text-dusk">Looking it up…</p>}

        <form onSubmit={send} className="mt-6">
          {error && <div className="mb-3"><ErrorNote text={error} /></div>}
          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              aria-label="Your question"
              placeholder="Write a question"
              autoComplete="off"
              className={inputStyle}
            />
            <Button type="submit" disabled={waiting}>Ask</Button>
          </div>
          <p className="mt-2 text-base text-dusk">Ask Adda cannot book for you, and an AI answer can be wrong. The Book page shows the live prices and seats.</p>
        </form>
        <div ref={end} />
      </div>
    </div>
  )
}
