// A form field with its label and error message together.
// Example: <Field label="Email" error={errors.email}><input className={inputStyle} ... /></Field>
import type { ReactNode } from 'react'

export const inputStyle =
  'w-full min-h-12 rounded-control border-2 border-dusk bg-white px-3 py-2 focus:border-ink disabled:bg-haze'

type Props = { label: string; error?: string; hint?: string; children: ReactNode }

export function Field({ label, error, hint, children }: Props) {
  return (
    <label className="block">
      <span className="mb-1 block font-bold">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-base text-dusk">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-base font-semibold text-danger">
          {error}
        </span>
      )}
    </label>
  )
}
