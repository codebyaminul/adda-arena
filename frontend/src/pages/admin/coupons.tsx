// FR-31: the admin adds, sees, edits and deletes coupons.
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '../../components/shared/Button'
import { ConfirmBox } from '../../components/admin/ConfirmBox'
import { CouponForm } from '../../components/admin/CouponForm'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { useToast } from '../../components/shared/Toast'
import { api } from '../../services/api'
import { today } from '../../services/format'
import { longDate } from '../../services/report-text'
import { useData } from '../../services/useData'
import type { Coupon } from '../../types'

export const Route = createFileRoute('/admin/coupons')({ component: Page })

// A coupon works only when it is on AND its last day is not over
function couponStatus(coupon: Coupon) {
  if (!coupon.is_active) return 'Turned off'
  return coupon.expires_on < today() ? 'Ended' : 'Working'
}

const linkButton = 'min-h-11 px-2 font-bold underline underline-offset-4'

function Page() {
  const toast = useToast()
  const { data: coupons, error, loading, reload } = useData<Coupon[]>('/coupons')
  const [editing, setEditing] = useState<Coupon | 'new' | null>(null) // null means the form is closed
  const [deleting, setDeleting] = useState<Coupon | null>(null)

  async function deleteCoupon(coupon: Coupon) {
    await api.delete(`/coupons/${coupon.id}`)
    toast(`${coupon.code} deleted`)
    setDeleting(null)
    reload()
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1>Coupons</h1>
        <Button onClick={() => setEditing('new')}>Add coupon</Button>
      </div>

      {loading && !coupons && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {coupons?.length === 0 && <Empty text="There are no coupons yet. Add one, and players can use it at checkout." />}

      {coupons && coupons.length > 0 && (
        <div tabIndex={0} role="region" aria-label="Coupons" className="relative overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b-2 border-ink">
              <tr>
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Discount</th>
                <th className="py-2 pr-4">Last day</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2"><span className="sr-only">Edit or delete</span></th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="h-16 border-b border-haze-dark">
                  <td className="pr-4 text-xl font-bold">{coupon.code}</td>
                  <td className="pr-4">{coupon.percent_off}% off</td>
                  <td className="pr-4">{longDate(coupon.expires_on)}</td>
                  <td className={`pr-4 ${couponStatus(coupon) === 'Working' ? 'font-bold' : 'text-dusk'}`}>{couponStatus(coupon)}</td>
                  <td className="text-right whitespace-nowrap">
                    <button type="button" className={linkButton} aria-label={`Edit ${coupon.code}`} onClick={() => setEditing(coupon)}>Edit</button>
                    <button type="button" className={`${linkButton} text-danger`} aria-label={`Delete ${coupon.code}`} onClick={() => setDeleting(coupon)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <CouponForm
          coupon={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null)
            reload()
          }}
        />
      )}
      {deleting && (
        <ConfirmBox title={`Delete ${deleting.code}?`} button="Delete coupon" isDanger onClose={() => setDeleting(null)} work={() => deleteCoupon(deleting)}>
          <p>Players can no longer use this code. You cannot undo this.</p>
        </ConfirmBox>
      )}
    </>
  )
}
