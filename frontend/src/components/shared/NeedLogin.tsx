// FR-02: put this around a page that only some people may open.
// Example: <NeedLogin roles={['admin']}>...</NeedLogin>
// The server checks the role again, because anyone can change code in their own browser.
import { Link, useLocation } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useUser } from '../../services/user'
import type { Role } from '../../types'
import { buttonStyle } from './Button'
import { Loading } from './Notice'

export function NeedLogin({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, checking } = useUser()
  const here = useLocation({ select: (location) => location.href })

  if (checking) return <div className="page-x"><Loading /></div>

  if (!user) {
    return (
      <div className="page-x py-16">
        <h1>Log in to continue</h1>
        <p className="mt-3 mb-6">You will come back to this page after you log in.</p>
        <Link to="/login" search={{ next: here }} className={buttonStyle()}>Log in</Link>
      </div>
    )
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page-x py-16">
        <h1>This page is for {roles.join(' and ')} accounts</h1>
        <p className="mt-3 mb-6">You are logged in as {user.name}, a {user.role}.</p>
        <Link to="/" className={buttonStyle()}>Go to the home page</Link>
      </div>
    )
  }

  return children
}
