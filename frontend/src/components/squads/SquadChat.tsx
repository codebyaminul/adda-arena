// FR-25: the chat of one squad. It asks the server for new messages every 3 seconds.
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { dayName, niceTime, today } from '../../services/format'
import { useRepeat } from '../../services/useRepeat'
import type { Message } from '../../types'
import { Button } from '../shared/Button'
import { inputStyle } from '../shared/Field'
import { Loading } from '../shared/Notice'

const MAX_LENGTH = 300

// canWrite is false for the café (reads only) and for a closed squad
export function SquadChat({ squadId, myId, canWrite }: { squadId: number; myId: number; canWrite: boolean }) {
  const [messages, setMessages] = useState<Message[] | null>(null) // null = not loaded yet
  const [text, setText] = useState('')
  const [loadError, setLoadError] = useState('')
  const [sendError, setSendError] = useState('')
  const [sending, setSending] = useState(false)

  const lastId = useRef(0) // the number of the newest message we have
  const box = useRef<HTMLDivElement>(null)

  const loadNew = useCallback(async () => {
    try {
      const news = await api.get<Message[]>(`/squads/${squadId}/messages?after=${lastId.current}`)
      setLoadError('')
      if (news.length > 0) lastId.current = Math.max(lastId.current, news[news.length - 1].id)
      // Two questions can be on the way together (the timer and a sent message),
      // so we keep only messages that are not in the list yet.
      setMessages((old) => {
        const have = old ?? []
        const added = news.filter((message) => !have.some((m) => m.id === message.id))
        return old && added.length === 0 ? old : [...have, ...added]
      })
    } catch (problem) {
      setLoadError(errorText(problem))
    }
  }, [squadId])

  useRepeat(loadNew, 3)

  // Scroll to the newest message each time the list grows
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [messages])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return setSendError('Write a message first.')
    setSending(true)
    setSendError('')
    try {
      await api.post(`/squads/${squadId}/messages`, { text })
      setText('')
      await loadNew() // brings our own message, and any message that came just before it
    } catch (problem) {
      setSendError(errorText(problem))
    } finally {
      setSending(false)
    }
  }

  return (
    <section>
      <h2 className="mb-4">Squad chat</h2>
      <div ref={box} role="log" aria-label="Messages" tabIndex={0} className="h-[380px] overflow-y-auto rounded-panel bg-haze p-4">
        {!messages && !loadError && <Loading />}
        {messages?.length === 0 && <p>{canWrite ? 'No messages yet. Say hi and tell the others how you like to play.' : 'No messages yet.'}</p>}
        <ul className="space-y-3">
          {messages?.map((message) => {
            const mine = message.user_id === myId
            const day = message.sent_at.slice(0, 10)
            return (
              <li key={message.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                <span className="text-base text-dusk">
                  {mine ? 'You' : message.name}, {day === today() ? '' : `${dayName(day)} `}{niceTime(message.sent_at.slice(11))}
                </span>
                {/* React writes this as plain text, so HTML or a script inside a message cannot run */}
                <p className={`max-w-[85%] rounded-panel px-4 py-2 wrap-anywhere whitespace-pre-wrap ${mine ? 'bg-brand' : 'bg-white'}`}>{message.text}</p>
              </li>
            )
          })}
        </ul>
      </div>

      {loadError && <p role="alert" className="mt-2 font-semibold text-danger">{loadError} We keep trying.</p>}

      {canWrite && (
        <form onSubmit={send} className="mt-3">
          <div className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_LENGTH}
              aria-label="Your message"
              placeholder="Write a message"
              autoComplete="off"
              className={inputStyle}
            />
            <Button type="submit" disabled={sending}>Send</Button>
          </div>
          {text.length > MAX_LENGTH - 50 && <p className="mt-1 text-base text-dusk">{MAX_LENGTH - text.length} letters left</p>}
          {sendError && <p role="alert" className="mt-1 font-semibold text-danger">{sendError}</p>}
        </form>
      )}
    </section>
  )
}
