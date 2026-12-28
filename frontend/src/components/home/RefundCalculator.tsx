// Home page: shows what a player gets back when they cancel in time (FR-19).
// The real refund is worked out on the server, in backend/src/booking/bookings.rules.js.
import { useState } from 'react'
import { taka } from '../../services/format'

const REFUND_PERCENT = 60

export function RefundCalculator() {
  const [paid, setPaid] = useState(400)
  const refund = Math.floor((paid * REFUND_PERCENT) / 100) // whole taka only

  return (
    <section className="page-x grid items-center gap-x-[clamp(32px,6vw,100px)] gap-y-10 bg-ink py-[clamp(56px,7vw,100px)] text-white lg:grid-cols-2">
      <div>
        <h2 className="text-[clamp(32px,3.6vw,54px)]">Can't make it? Get 60% back</h2>
        <p className="mt-5 max-w-[44ch]">
          Cancel any time before your slot starts. Once the slot has started, there is no refund.
        </p>
      </div>

      <div>
        <label htmlFor="paid" className="text-[22px] font-semibold">You paid {taka(paid)}</label>
        <input
          id="paid"
          type="range"
          min={200}
          max={1400}
          step={100}
          value={paid}
          onChange={(event) => setPaid(Number(event.target.value))}
          className="mt-1 mb-3.5 block h-11 w-full cursor-pointer accent-brand focus-visible:outline-brand"
        />
        {/* The bar is really split 60 to 40 */}
        <div className="grid grid-cols-[60fr_40fr] leading-tight font-semibold" aria-live="polite">
          <p className="rounded-l-panel bg-brand px-4 py-4 text-ink">
            <strong className="block text-[clamp(30px,3.4vw,46px)] leading-[1.1] font-extrabold">{taka(refund)}</strong> back to you
          </p>
          <p className="rounded-r-panel bg-ink-soft px-4 py-4">
            <strong className="block text-[clamp(30px,3.4vw,46px)] leading-[1.1] font-extrabold">{taka(paid - refund)}</strong> kept
          </p>
        </div>
      </div>
    </section>
  )
}
