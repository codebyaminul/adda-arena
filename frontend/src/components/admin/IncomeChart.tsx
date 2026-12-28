// FR-32: the bar chart on the income page. It is made of plain divs, without a chart package.
// One bar is one day, week or month. The height of the bar is the income.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { taka } from '../../services/format'
import { periodName, shortPeriod, signedTaka } from '../../services/report-text'
import type { ReportGroup, ReportRow } from '../../types'

// Finds a round step for the lines behind the bars, such as 500, 1,000 or 2,000
function roundStep(biggest: number) {
  const rough = biggest / 4 // we want about 4 lines
  const power = 10 ** Math.floor(Math.log10(Math.max(rough, 1))) // 1, 10, 100, 1000...
  return [1, 2, 5, 10].map((n) => n * power).find((step) => step >= rough) ?? power
}

export function IncomeChart({ rows, group }: { rows: ReportRow[]; group: ReportGroup }) {
  const [active, setActive] = useState<number | null>(null) // the bar under the mouse or keyboard

  // A year of days does not fit on a phone. Then the chart starts at the right end, with the newest days.
  const scrollBox = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = scrollBox.current
    if (box) box.scrollLeft = box.scrollWidth
  }, [rows])

  // The scale. Income is below 0 when a day has more refunds than payments.
  const highest = Math.max(0, ...rows.map((row) => row.income))
  const lowest = Math.min(0, ...rows.map((row) => row.income))
  const step = roundStep(highest - lowest)
  const top = Math.max(step, Math.ceil(highest / step) * step)
  const bottom = Math.floor(lowest / step) * step

  const lines: number[] = []
  for (let value = bottom; value <= top; value += step) lines.push(value)

  // How far up a value is: 0 is the bottom of the chart and 100 is the top
  const percent = (value: number) => ((value - bottom) / (top - bottom)) * 100

  const labelEvery = Math.ceil(rows.length / 6) // about 6 dates fit under the chart
  const barWidth = rows.length > 60 ? 'w-[calc(100%-1px)]' : 'w-[calc(100%-2px)]' // the rest is white space between bars
  const activeRow = active === null ? null : rows[active]

  function moveWithKeys(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (active ?? rows.length) + (event.key === 'ArrowRight' ? 1 : -1)
    setActive(Math.min(rows.length - 1, Math.max(0, next)))
  }

  return (
    <figure>
      {/* The numbers of the bar that is chosen. It always has a line of its own, so nothing jumps. */}
      <figcaption aria-live="polite" className="mb-3 min-h-14 sm:min-h-8">
        {activeRow ? (
          <>
            <strong className="text-xl">{signedTaka(activeRow.income)}</strong>{' '}
            {periodName(activeRow.period, group)}: {taka(activeRow.payments)} paid, {taka(activeRow.refunds)} refunded
          </>
        ) : (
          <span className="text-dusk">Point at a bar to see its numbers. On a keyboard, use the left and right arrow keys.</span>
        )}
      </figcaption>

      <div className="flex">
        {/* Money on the left side */}
        <div aria-hidden className="relative h-64 w-20 shrink-0 text-base text-dusk tabular-nums">
          {lines.map((value) => (
            <span key={value} className="absolute right-3 translate-y-1/2 leading-none" style={{ bottom: `${percent(value)}%` }}>
              {signedTaka(value)}
            </span>
          ))}
        </div>

        {/* Every bar gets at least 3 pixels. If that is too wide for the screen, only this box scrolls. */}
        <div ref={scrollBox} className="grow overflow-x-auto overflow-y-hidden pt-2 -mt-2">
          <div style={{ minWidth: rows.length * 3 }}>
            <div
              tabIndex={0}
              role="group"
              aria-label="Income chart. Use the left and right arrow keys. The table below has the same numbers."
              onKeyDown={moveWithKeys}
              onFocus={() => setActive((now) => now ?? rows.length - 1)}
              onBlur={() => setActive(null)}
              onMouseLeave={() => setActive(null)}
              className="relative flex h-64 focus-visible:outline-offset-[-3px]"
            >
              {lines.map((value) => (
                <div
                  key={value}
                  className={`absolute inset-x-0 border-t ${value === 0 ? 'border-ink' : 'border-haze-dark'}`}
                  style={{ bottom: `${percent(value)}%` }}
                />
              ))}
              {rows.map((row, index) => (
                // The whole column reacts to the mouse, so a small bar is easy to hit
                <div
                  key={row.period}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => setActive(index)}
                  className={`relative flex-1 ${index === active ? 'bg-brand' : ''}`}
                >
                  <div
                    data-bar
                    className={`absolute left-1/2 max-w-6 -translate-x-1/2 bg-ink ${barWidth} ${row.income < 0 ? 'rounded-b-[4px]' : 'rounded-t-[4px]'}`}
                    style={{
                      bottom: `${percent(Math.min(0, row.income))}%`,
                      height: `${percent(Math.abs(row.income)) - percent(0)}%`,
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Dates under the bars. A phone shows every second one. */}
            <div aria-hidden className="flex h-8 text-base text-dusk">
              {rows.map((row, index) => (
                <div key={row.period} className="relative flex-1">
                  {index % labelEvery === 0 && (
                    <span className={`absolute top-1 left-1/2 whitespace-nowrap ${index === 0 && rows.length > 12 ? '' : '-translate-x-1/2'} ${(index / labelEvery) % 2 === 1 ? 'hidden sm:block' : ''}`}>
                      {shortPeriod(row.period, group)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}
