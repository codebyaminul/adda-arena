// A box over the page, for forms and "are you sure?" questions.
// It uses the browser's own <dialog>, so the Esc key and keyboard focus already work.
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

type Props = { title: string; onClose: () => void; children: ReactNode }

export function Modal({ title, onClose, children }: Props) {
  const box = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = box.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={box}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault() // the page decides when the box closes
        onClose()
      }}
      className="m-auto w-[min(560px,calc(100vw-24px))] rounded-panel p-6 text-ink backdrop:bg-ink/60"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2>{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-haze">
          <X aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  )
}
