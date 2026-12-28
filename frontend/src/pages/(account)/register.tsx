// FR-01: a guest makes a player account. After that the player is logged in directly.
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/shared/Button'
import { Field, inputStyle } from '../../components/shared/Field'
import { ErrorNote } from '../../components/shared/Notice'
import { useToast } from '../../components/shared/Toast'
import { api, errorText } from '../../services/api'
import { checkEmail, checkName, checkNewPassword, checkPhone } from '../../services/checks'
import { readNext } from '../../services/startPage'
import { useUser } from '../../services/user'
import type { User } from '../../types'

export const Route = createFileRoute('/(account)/register')({ validateSearch: readNext, component: Page })

function Page() {
  const { next } = Route.useSearch()
  const { logIn } = useUser()
  const router = useRouter()
  const toast = useToast()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [errors, setErrors] = useState({ name: '', email: '', phone: '', password: '' })
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()

    // FR-03: check every field, and stop if one of them has a message
    const found = {
      name: checkName(form.name),
      email: checkEmail(form.email),
      phone: checkPhone(form.phone),
      password: checkNewPassword(form.password),
    }
    setErrors(found)
    if (Object.values(found).some((message) => message !== '')) return

    setSending(true)
    setServerError('')
    try {
      const answer = await api.post<{ token: string; user: User }>('/auth/register', form)
      logIn(answer.token, answer.user)
      toast(`Welcome, ${answer.user.name}`)
      router.history.replace(next ?? '/')
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <div className="page-x grid items-start gap-x-20 py-12 md:py-16 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <div>
        <h1>Create an account</h1>
        <p className="mt-3">You need one to book a seat, save games and join a squad.</p>

        <form onSubmit={send} noValidate className="mt-8 grid gap-5">
          <Field label="Name" error={errors.name}>
            <input autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputStyle} />
          </Field>
          <Field label="Email" error={errors.email}>
            <input type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputStyle} />
          </Field>
          <Field label="Mobile number" error={errors.phone} hint="11 digits, starting with 01">
            <input type="tel" autoComplete="tel-national" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputStyle} />
          </Field>
          <Field label="Password" error={errors.password} hint="At least 8 characters">
            <input type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className={inputStyle} />
          </Field>
          {serverError && <ErrorNote text={serverError} />}
          <Button type="submit" disabled={sending}>{sending ? 'Creating account…' : 'Create account'}</Button>
        </form>

        <p className="mt-6">
          Already have an account?{' '}
          <Link to="/login" search={{ next }} className="inline-block py-2 font-bold underline underline-offset-4">Log in</Link>
        </p>
      </div>

      <img src="/photos/pc-room.jpg" alt="Rows of gaming PCs in a café" className="hidden h-full max-h-[680px] w-full rounded-panel object-cover lg:block" />
    </div>
  )
}
