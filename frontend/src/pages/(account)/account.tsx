// FR-01: the logged-in person sees their details and can change the name and phone.
import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button, buttonStyle } from '../../components/shared/Button'
import { Field, inputStyle } from '../../components/shared/Field'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { ErrorNote } from '../../components/shared/Notice'
import { useToast } from '../../components/shared/Toast'
import { api, errorText } from '../../services/api'
import { checkName, checkPhone } from '../../services/checks'
import { useUser } from '../../services/user'
import type { User } from '../../types'

export const Route = createFileRoute('/(account)/account')({ component: Page })

function Page() {
  return (
    <NeedLogin>
      <Account />
    </NeedLogin>
  )
}

function Account() {
  const { user } = useUser()
  if (!user) return null // NeedLogin already made sure there is a user. This line is for TypeScript.

  return (
    <div className="page-x py-12 md:py-16">
      <h1>My account</h1>
      <div className="mt-8 grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,460px)_minmax(0,560px)]">
        <DetailsForm user={user} />
        {user.role === 'player' && <Points points={user.points} />}
      </div>
    </div>
  )
}

function DetailsForm({ user }: { user: User }) {
  const { refreshUser } = useUser()
  const toast = useToast()

  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone)
  const [errors, setErrors] = useState({ name: '', phone: '' })
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()

    const found = { name: checkName(name), phone: checkPhone(phone) } // FR-03
    setErrors(found)
    if (found.name || found.phone) return

    setSending(true)
    setServerError('')
    try {
      await api.put('/auth/me', { name, phone })
      await refreshUser() // so the menu shows the new name too
      toast('Your details are saved')
    } catch (problem) {
      setServerError(errorText(problem))
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={send} noValidate className="grid content-start gap-5">
      <Field label="Name" error={errors.name}>
        <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={inputStyle} />
      </Field>
      <Field label="Mobile number" error={errors.phone}>
        <input type="tel" autoComplete="tel-national" value={phone} onChange={(event) => setPhone(event.target.value)} className={inputStyle} />
      </Field>
      <Field label="Email" hint="You log in with this email, so it cannot be changed.">
        <input value={user.email} disabled className={inputStyle} />
      </Field>
      {serverError && <ErrorNote text={serverError} />}
      <Button type="submit" disabled={sending} className="justify-self-start">{sending ? 'Saving…' : 'Save details'}</Button>
    </form>
  )
}

// FR-18: how many points the player has, and how points work
function Points({ points }: { points: number }) {
  return (
    <section>
      <div className="rounded-panel bg-brand p-6">
        <h2>Your points</h2>
        <p className="mt-2 text-[64px] leading-none font-extrabold">{points}</p>
        <p className="mt-4 max-w-[44ch]">
          You get 1 point for every ৳10 you pay, added when you check in at the café. 100 points take ৳50 off a booking.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/bookings" className={buttonStyle('plain')}>See my bookings</Link>
        <Link to="/wishlist" className={buttonStyle('plain')}>See saved games</Link>
      </div>
    </section>
  )
}
