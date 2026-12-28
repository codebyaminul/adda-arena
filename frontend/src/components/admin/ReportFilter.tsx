// The choices above the income report: which days, and how to group them.
import { useState, type FormEvent } from 'react'
import { rangeProblem } from '../../services/check-date'
import { addDays, today } from '../../services/format'
import type { ReportGroup } from '../../types'
import { Button } from '../shared/Button'
import { inputStyle } from '../shared/Field'

export type ReportChoice = { group: ReportGroup; from: string; to: string }

const groups: { value: ReportGroup; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
const quickDays = [7, 30, 90]

const choiceStyle =
  'min-h-12 rounded-control bg-haze px-4 font-semibold hover:bg-haze-dark aria-pressed:bg-ink aria-pressed:text-brand'

type Props = { choice: ReportChoice; onChange: (choice: ReportChoice) => void }

export function ReportFilter({ choice, onChange }: Props) {
  // What is typed in the two date boxes. The report changes only after "Show these days".
  const [from, setFrom] = useState(choice.from)
  const [to, setTo] = useState(choice.to)
  const [error, setError] = useState(rangeProblem(choice.from, choice.to))

  function submit(event: FormEvent) {
    event.preventDefault()
    const problem = rangeProblem(from, to)
    setError(problem)
    if (!problem) onChange({ ...choice, from, to })
  }

  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-5">
      <form onSubmit={submit} noValidate className="w-full sm:w-auto">
        <div className="grid grid-cols-2 items-end gap-3 sm:flex">
          <label>
            <span className="mb-1 block font-bold">From</span>
            <input type="date" value={from} max={today()} onChange={(event) => setFrom(event.target.value)} aria-describedby="range-error" className={inputStyle} />
          </label>
          <label>
            <span className="mb-1 block font-bold">To</span>
            <input type="date" value={to} max={today()} onChange={(event) => setTo(event.target.value)} aria-describedby="range-error" className={inputStyle} />
          </label>
          <Button type="submit" className="col-span-2">Show these days</Button>
        </div>
        <p id="range-error" role="alert" className="text-base font-semibold text-danger">{error}</p>
      </form>

      <fieldset>
        <legend className="mb-1 font-bold">Quick choice</legend>
        <div className="flex flex-wrap gap-2">
          {quickDays.map((days) => {
            const first = addDays(today(), 1 - days) // today counts as one of the days
            return (
              <button key={days} type="button" className={choiceStyle}
                aria-pressed={choice.from === first && choice.to === today()}
                onClick={() => onChange({ ...choice, from: first, to: today() })}>
                {days} days
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1 font-bold">Group by</legend>
        <div className="flex flex-wrap gap-2">
          {groups.map((group) => (
            <button key={group.value} type="button" className={choiceStyle}
              aria-pressed={choice.group === group.value}
              onClick={() => onChange({ ...choice, group: group.value })}>
              {group.label}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
