// Where a person goes after login.
import type { Role } from '../types'

// The first page of each role
export const startPage: Record<Role, '/' | '/manager' | '/admin'> = {
  player: '/',
  manager: '/manager',
  admin: '/admin',
}

// ?next=/games/2 in the address is the page to go back to after login.
// Only pages of this site are allowed: the text must start with one "/", not with "//" or "/\".
// Without this check, a bad link could send people to another website after login.
// For a bad value it must say undefined: if "next" is only left out, the router keeps the bad value.
export function readNext(search: Record<string, unknown>): { next?: string } {
  const isSafe = typeof search.next === 'string' && /^\/(?![/\\])/.test(search.next)
  return { next: isSafe ? (search.next as string) : undefined }
}
