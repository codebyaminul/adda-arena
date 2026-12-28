// FR-16: every payment and refund between two days, newest first.
import { useState } from 'react'
import { niceDateTime, taka } from '../../services/format'
import { useData } from '../../services/useData'
import type { Transaction } from '../../types'
import { Badge } from '../shared/Badge'
import { Button } from '../shared/Button'
import { Empty, ErrorNote, Loading } from '../shared/Notice'

const LINES_AT_ONCE = 20

export function ReportTransactions({ from, to }: { from: string; to: string }) {
  const { data, error, loading, reload } = useData<Transaction[]>(`/reports/transactions?from=${from}&to=${to}`)
  const [count, setCount] = useState(LINES_AT_ONCE) // how many lines are shown

  if (error) return <ErrorNote text={error} onRetry={reload} />
  if (loading || !data) return <Loading />
  if (data.length === 0) return <Empty text="No payments or refunds between these days. Choose other dates above." />

  return (
    <>
      <p className="mb-3">Failed and pending payments are in this list too, but they do not count as income.</p>
      <div tabIndex={0} role="region" aria-label="Transactions" className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead className="border-b-2 border-ink">
            <tr>
              <th className="py-2 pr-4">Time</th>
              <th className="py-2 pr-4">Booking</th>
              <th className="py-2 pr-4">Customer</th>
              <th className="py-2 pr-4">Type</th>
              <th className="py-2 pr-4">Paid by</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.slice(0, count).map((item) => (
              <tr key={item.id} className="h-12 border-b border-haze-dark">
                <td className="pr-4 whitespace-nowrap">{niceDateTime(item.created_at)}</td>
                <td className="pr-4 whitespace-nowrap">{item.booking_code}</td>
                <td className="pr-4">{item.customer}</td>
                <td className="pr-4">{item.type === 'refund' ? 'Refund' : 'Payment'}</td>
                <td className="pr-4">{item.method === 'cash' ? 'Cash' : 'Online'}</td>
                <td className="pr-4"><Badge status={item.status} /></td>
                {/* A refund leaves the café, so it gets a minus sign */}
                <td className="text-right font-bold tabular-nums">{item.type === 'refund' && '−'}{taka(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <p>Showing {Math.min(count, data.length)} of {data.length}</p>
        {count < data.length && <Button look="plain" onClick={() => setCount(count + LINES_AT_ONCE)}>Show {LINES_AT_ONCE} more</Button>}
      </div>
    </>
  )
}
