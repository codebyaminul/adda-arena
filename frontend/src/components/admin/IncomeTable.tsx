// FR-32: the numbers behind the chart, one line per day, week or month.
import { taka } from '../../services/format'
import { periodName, signedTaka } from '../../services/report-text'
import type { ReportGroup, ReportRow } from '../../types'

const headings = { day: 'Day', week: 'Week', month: 'Month' }

export function IncomeTable({ rows, group }: { rows: ReportRow[]; group: ReportGroup }) {
  return (
    // A long list scrolls inside this box, and the headings stay at the top
    <div tabIndex={0} role="region" aria-label="Income table" className="max-h-[480px] overflow-auto">
      <table className="w-full min-w-[560px] text-right tabular-nums">
        <thead className="sticky top-0 bg-white shadow-[inset_0_-2px_0_var(--color-ink)]">
          <tr>
            <th className="py-2 pr-4 text-left">{headings[group]}</th>
            <th className="py-2 pr-4">Number of payments</th>
            <th className="py-2 pr-4">Payments</th>
            <th className="py-2 pr-4">Refunds</th>
            <th className="py-2 pr-2">Income</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.period} className="h-11 border-b border-haze-dark">
              <td className="pr-4 text-left whitespace-nowrap">{periodName(row.period, group)}</td>
              <td className="pr-4">{row.bookings}</td>
              <td className="pr-4">{taka(row.payments)}</td>
              <td className="pr-4">{taka(row.refunds)}</td>
              <td className="pr-2 font-bold">{signedTaka(row.income)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
