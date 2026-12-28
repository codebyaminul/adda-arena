// FR-01: log in with email and password.
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button, buttonStyle } from '../../components/shared/Button'
import { Field, inputStyle } from '../../components/shared/Field'
import { ErrorNote } from '../../components/shared/Notice'
import { api, errorText } from '../../services/api'
import { checkEmail } from '../../services/checks'
import { readNext, startPage } from '../../services/startPage'
import { useUser } from '../../services/user'
import type { User } from '../../types'

export const Route = createFileRoute('/(account)/login')({ validateSearch: readNext, component: Page })

// This is a student demo, so the sample accounts are open for everyone to try
const demoPassword = 'demo1234'
const demoAccounts = [
  { email: 'player@adda.test', role: 'Player', can: 'Books seats, finds squads and writes reviews' },
  { email: 'manager@adda.test', role: 'Manager', can: 'Works at the front desk' },
  { email: 'admin@adda.test', role: 'Admin', can: 'Sees income, changes games and prices' },
]

function Page() {
  const { next } = Route.useSearch()
  const { user, logIn } = useUser()
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault() // stops the browser from loading the page again

    // FR-03: check in the browser first
    const found = { email: checkEmail(email), password: password ? '' : 'Enter your password.' }
    setErrors(found)
    if (found.email || found.password) return

    setSending(true)
    setServerError('')
    try {
      const answer = await api.post<{ token: string; user: User }>('/auth/login', { email, password })
      logIn(answer.token, answer.user)
      // replace: the back button should not come back to the login page
      router.history.replace(next ?? startPage[answer.user.role])
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
    }
  }

  function fillIn(demoEmail: string) {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setErrors({})
    setServerError('')
  }

  // Someone who is already logged in opened this page
  if (user && !sending) {
    return (
      <div className="page-x py-12 md:py-16">
        <h1>You are logged in as {user.name}</h1>
        <p className="mt-3 mb-6">To use another account, log out in the menu first.</p>
        <Link to={startPage[user.role]} className={buttonStyle()}>Go to your start page</Link>
      </div>
    )
  }

  return (
    <div className="page-x grid gap-x-20 gap-y-12 py-12 md:py-16 lg:grid-cols-[minmax(0,460px)_minmax(0,560px)]">
      <div>
        <h1>Log in</h1>
        <form onSubmit={send} noValidate className="mt-8 grid gap-5">
          <Field label="Email" error={errors.email}>
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputStyle} />
          </Field>
          <Field label="Password" error={errors.password}>
            <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputStyle} />
          </Field>
          {serverError && <ErrorNote text={serverError} />}
          <Button type="submit" disabled={sending}>{sending ? 'Logging in…' : 'Log in'}</Button>
        </form>
        <p className="mt-6">
          New here?{' '}
          <Link to="/register" search={{ next }} className="inline-block py-2 font-bold underline underline-offset-4">Create an account</Link>
        </p>
      </div>

      <section className="self-start rounded-panel bg-haze p-6">
        <h2>Try a demo account</h2>
        <p className="mt-2">This is a student project with sample data. Pick an account to fill in the form, then log in.</p>
        <ul className="mt-4">
          {demoAccounts.map((account) => (
            <li key={account.email} className="flex items-center justify-between gap-4 border-t-2 border-white py-4 last:pb-0">
              <div>
                <h3>{account.role}</h3>
                <p className="text-base text-dusk">{account.can}</p>
              </div>
              <button
                type="button"
                onClick={() => fillIn(account.email)}
                aria-label={`Fill in the ${account.role} account`}
                className="min-h-11 shrink-0 rounded-control border-2 border-ink px-4 font-bold hover:bg-white"
              >
                Fill in
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
