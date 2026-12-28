// Runs some work now and then again every few seconds, for example to look for new chat messages.
// It rests while the browser tab is hidden and stops when the page is closed.
// Example: useRepeat(loadMessages, 3)   (loadMessages must be made with useCallback)
import { useEffect } from 'react'

export function useRepeat(work: () => void, seconds: number) {
  useEffect(() => {
    const workIfVisible = () => {
      if (!document.hidden) work()
    }
    work()
    const timer = window.setInterval(workIfVisible, seconds * 1000)
    // The person comes back to the tab: look at once, do not wait for the timer
    document.addEventListener('visibilitychange', workIfVisible)

    // React runs this when the page is closed
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', workIfVisible)
    }
  }, [work, seconds])
}
