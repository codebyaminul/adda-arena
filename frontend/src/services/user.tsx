// Remembers who is logged in, for every page.
// Example: const { user, logOut } = useUser()
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '../types'
import { api, getToken, removeToken, saveToken } from './api'

type UserBox = {
  user: User | null
  checking: boolean // true while we ask the server who the saved token belongs to
  logIn: (token: string, user: User) => void
  logOut: () => void
  refreshUser: () => Promise<void> // call it after points or the name change
}

const UserContext = createContext<UserBox | null>(null)

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(getToken() !== null)

  const refreshUser = useCallback(async () => {
    try {
      setUser(await api.get<User>('/auth/me'))
    } catch {
      setUser(null)
    }
  }, [])

  // When the website opens: if there is a saved token, ask whose it is
  useEffect(() => {
    if (getToken()) refreshUser().finally(() => setChecking(false))
  }, [refreshUser])

  function logIn(token: string, newUser: User) {
    saveToken(token)
    setUser(newUser)
  }

  function logOut() {
    removeToken()
    setUser(null)
  }

  return <UserContext value={{ user, checking, logIn, logOut, refreshUser }}>{children}</UserContext>
}

export function useUser() {
  const box = useContext(UserContext)
  if (!box) throw new Error('useUser must be used inside UserProvider')
  return box
}
