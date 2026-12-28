// Loads data for a page and remembers three things: the data, the error and if it is still loading.
// Example: const { data: games, error, loading, reload } = useData<Game[]>('/games')
// Give null as the path to load nothing yet.
import { useCallback, useEffect, useState } from 'react'
import { api, errorText } from './api'

export function useData<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(path !== null)
  const [round, setRound] = useState(0) // reload() adds 1, which runs the effect again

  useEffect(() => {
    if (path === null) {
      setData(null)
      setLoading(false)
      return
    }
    let stopped = false // true when the page was closed or the path changed before the answer came
    setLoading(true)
    setError('')
    api
      .get<T>(path)
      .then((answer) => !stopped && setData(answer))
      .catch((problem) => {
        if (stopped) return
        setData(null)
        setError(errorText(problem))
      })
      .finally(() => !stopped && setLoading(false))
    return () => {
      stopped = true
    }
  }, [path, round])

  const reload = useCallback(() => setRound((n) => n + 1), [])
  return { data, error, loading, reload }
}
