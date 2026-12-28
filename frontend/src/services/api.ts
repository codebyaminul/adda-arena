// The only place that talks to the back end. Pages never use fetch() themselves.
// Example: const games = await api.get<Game[]>('/games')

const TOKEN_KEY = 'adda-token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const saveToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const removeToken = () => localStorage.removeItem(TOKEN_KEY)

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers.Authorization = 'Bearer ' + token // tells the server who is asking
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch('/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch {
    throw new Error('No connection to the server. Check that it is running.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? 'The server did not answer. Check that it is running.')
  return data as T
}

export const api = {
  get: <T>(path: string) => send<T>('GET', path),
  post: <T>(path: string, body: unknown = {}) => send<T>('POST', path, body),
  put: <T>(path: string, body: unknown = {}) => send<T>('PUT', path, body),
  delete: <T>(path: string) => send<T>('DELETE', path),
}

// Turns any error into text that can be shown on the page
export const errorText = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong. Try again.')
