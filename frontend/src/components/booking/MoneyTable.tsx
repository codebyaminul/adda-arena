// FR-16: every payment and refund of one booking.
import { niceDateTime, taka } from '../../services/format'
import type { Transaction } from '../../types'
import { Badge } from '../shared/Badge'

export function MoneyTable({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) return <p>No payment yet.</p>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b-2 border-ink">
            <th scope="col" className="py-2 pr-4">What</th>
            <th scope="col" className="py-2 pr-4">Status</th>
            <th scope="col" className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((one) => (
            <tr key={one.id} className="border-b border-haze-dark">
              <td className="py-3 pr-4">
                <span className="block font-semibold">{one.type === 'payment' ? 'Payment' : 'Refund'}, {one.method}</span>
                <span className="block text-base text-dusk">{niceDateTime(one.created_at)}</span>
              </td>
              <td className="py-3 pr-4"><Badge status={one.status} /></td>
              <td className="py-3 text-right font-bold">{taka(one.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
