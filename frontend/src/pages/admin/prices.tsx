// FR-33: the admin changes the prices of each zone.
import { createFileRoute } from '@tanstack/react-router'
import { ErrorNote, Loading } from '../../components/shared/Notice'
import { ZonePriceForm } from '../../components/admin/ZonePriceForm'
import { useData } from '../../services/useData'
import type { Zone } from '../../types'

export const Route = createFileRoute('/admin/prices')({ component: Page })

function Page() {
  const { data: zones, error, loading, reload } = useData<Zone[]>('/zones')

  return (
    <>
      <h1>Prices</h1>
      <p className="mt-3 mb-8 max-w-[60ch]">
        Prices are in taka for one seat, or one whole squad room, and one slot of two hours. New prices count from the next booking. Old bookings keep the price they were made with.
      </p>
      {loading && !zones && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {zones?.map((zone) => <ZonePriceForm key={zone.id} zone={zone} onSaved={reload} />)}
    </>
  )
}
