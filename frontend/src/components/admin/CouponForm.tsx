// FR-31: the form to add a coupon or edit one.
import { useState, type FormEvent } from 'react'
import { api, errorText } from '../../services/api'
import { isRealDate } from '../../services/check-date'
import { addDays, today } from '../../services/format'
import type { Coupon } from '../../types'
import { Button } from '../shared/Button'
import { Field, inputStyle } from '../shared/Field'
import { Modal } from '../shared/Modal'
import { useToast } from '../shared/Toast'

type Errors = { code?: string; percent?: string; date?: string }

// coupon is null when we add a new one
type Props = { coupon: Coupon | null; onClose: () => void; onDone: () => void }

export function CouponForm({ coupon, onClose, onDone }: Props) {
  const toast = useToast()
  const [code, setCode] = useState(coupon?.code ?? '')
  const [percent, setPercent] = useState(String(coupon?.percent_off ?? ''))
  const [date, setDate] = useState(coupon?.expires_on ?? addDays(today(), 30))
  const [isActive, setIsActive] = useState(coupon?.is_active ?? true)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    // FR-03: check here first. The server checks everything again.
    const cleanCode = code.trim().toUpperCase()
    const number = Number(percent)
    const found: Errors = {}
    if (!/^[A-Z0-9]{3,20}$/.test(cleanCode)) found.code = 'Use 3 to 20 letters or digits, without spaces.'
    if (!Number.isInteger(number) || number < 1 || number > 90) found.percent = 'Type a whole number from 1 to 90.'
    if (!isRealDate(date)) found.date = 'Choose a date.'
    else if (!coupon && date < today()) found.date = 'The last day must be today or later.'
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSending(true)
    setServerError('')
    const body = { code: cleanCode, percent_off: number, expires_on: date, is_active: isActive }
    try {
      if (coupon) await api.put(`/coupons/${coupon.id}`, body)
      else await api.post('/coupons', body)
      toast(coupon ? `${cleanCode} saved` : `${cleanCode} added`)
      onDone()
    } catch (problem) {
      setServerError(errorText(problem))
      setSending(false)
    }
  }

  return (
    <Modal title={coupon ? `Edit ${coupon.code}` : 'Add a coupon'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-4">
        <Field label="Code" error={errors.code} hint="Players type this at checkout, for example EID25.">
          <input value={code} onChange={(event) => setCode(event.target.value)} maxLength={20} autoComplete="off" className={`${inputStyle} uppercase`} />
        </Field>
        <Field label="Discount in percent" error={errors.percent}>
          <input type="number" min={1} max={90} inputMode="numeric" value={percent} onChange={(event) => setPercent(event.target.value)} className={inputStyle} />
        </Field>
        <Field label="Last day" error={errors.date}>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputStyle} />
        </Field>
        <label className="flex min-h-11 items-center gap-3 font-bold">
          <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="size-6 accent-ink" />
          Players can use this coupon
        </label>
        {serverError && <p role="alert" className="font-semibold text-danger">{serverError}</p>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={sending}>{coupon ? 'Save coupon' : 'Add coupon'}</Button>
          <Button look="plain" onClick={onClose}>Close</Button>
        </div>
      </form>
    </Modal>
  )
}
