// A short message at the bottom of the screen that goes away by itself.
// Example: const toast = useToast();  toast('Game added')
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

const ToastContext = createContext<(text: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState('')
  const timer = useRef(0)

  const show = useCallback((newText: string) => {
    setText(newText)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setText(''), 4000)
  }, [])

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {text && <p className="rounded-control bg-ink px-5 py-3 font-semibold text-white shadow-lg">{text}</p>}
      </div>
    </ToastContext>
  )
}

export const useToast = () => useContext(ToastContext)
