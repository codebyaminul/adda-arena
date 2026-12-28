// An "are you sure?" box for the admin pages.
// "work" is what happens after the main button. If it fails, the message shows here.
import { useState, type ReactNode } from 'react'
import { errorText } from '../../services/api'
import { Button } from '../shared/Button'
import { Modal } from '../shared/Modal'

type Props = {
  title: string
  button: string // says exactly what happens, for example "Delete coupon"
  isDanger?: boolean
  work: () => Promise<void>
  onClose: () => void
  children: ReactNode
}

export function ConfirmBox({ title, button, isDanger, work, onClose, children }: Props) {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function go() {
    setSending(true)
    setError('')
    try {
      await work()
    } catch (problem) {
      setError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      {children}
      {error && <p role="alert" className="mt-3 font-semibold text-danger">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button look={isDanger ? 'danger' : 'main'} disabled={sending} onClick={go}>{button}</Button>
        <Button look="plain" onClick={onClose}>Go back</Button>
      </div>
    </Modal>
  )
}
