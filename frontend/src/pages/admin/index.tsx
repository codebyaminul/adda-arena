// FR-32: the income of the café by day, week or month.
// The choices are in the address: /admin?group=week&from=2027-01-01&to=2027-01-31
import { createFileRoute } from '@tanstack/react-router'
import { FileDown } from 'lucide-react'
import { Button } from '../../components/shared/Button'
import { IncomeChart } from '../../components/admin/IncomeChart'
import { IncomeTable } from '../../components/admin/IncomeTable'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { ReportFilter, type ReportChoice } from '../../components/admin/ReportFilter'
import { ReportTransactions } from '../../components/admin/ReportTransactions'
import { isRealDate, rangeProblem } from '../../services/check-date'
import { addDays, taka, today } from '../../services/format'
import { saveIncomeReport } from '../../services/pdf-report'
import { signedTaka } from '../../services/report-text'
import { useData } from '../../services/useData'
import type { ReportGroup, ReportRow } from '../../types'

type Search = { group?: ReportGroup; from?: string; to?: string }

export const Route = createFileRoute('/admin/')({
  // Anyone can type anything in the address bar, so we keep only values that make sense
  validateSearch: (search): Search => ({
    group: search.group === 'week' || search.group === 'month' ? search.group : undefined,
    from: isRealDate(search.from) ? search.from : undefined,
    to: isRealDate(search.to) ? search.to : undefined,
  }),
  component: Page,
})

function Page() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  // Nothing in the address means: the last 30 days, by day
  const group = search.group ?? 'day'
  const to = search.to ?? today()
  const from = search.from ?? addDays(to, -29)
  const rangeIsFine = rangeProblem(from, to) === ''

  const { data: rows, error, loading, reload } = useData<ReportRow[]>(
    rangeIsFine ? `/reports/income?group=${group}&from=${from}&to=${to}` : null,
  )

  const sum = (key: 'payments' | 'refunds' | 'income') => (rows ?? []).reduce((total, row) => total + row[key], 0)
  const hasMoney = (rows ?? []).some((row) => row.payments > 0 || row.refunds > 0)

  return (
    <>
      <h1 className="mb-6">Income</h1>
      {/* A new key makes a new filter, so its date boxes always match the address, also after "back" */}
      <ReportFilter
        key={from + to}
        choice={{ group, from, to }}
        onChange={(choice: ReportChoice) => navigate({ search: choice })}
      />

      {loading && !rows && <Loading />}
      {error && <div className="mt-8"><ErrorNote text={error} onRetry={reload} /></div>}

      {rows && rangeIsFine && (
        // While other days are loading, the old numbers stay but look faded
        <div className={loading ? 'opacity-50' : ''}>
          <dl className="mt-10 mb-10 flex flex-wrap items-end gap-x-16 gap-y-4">
            <div>
              <dt className="font-semibold">Income</dt>
              <dd className="text-6xl leading-none font-extrabold tracking-tight">{signedTaka(sum('income'))}</dd>
            </div>
            <div>
              <dt className="font-semibold">Payments</dt>
              <dd className="text-3xl leading-none font-bold">{taka(sum('payments'))}</dd>
            </div>
            <div>
              <dt className="font-semibold">Refunds</dt>
              <dd className="text-3xl leading-none font-bold">{taka(sum('refunds'))}</dd>
            </div>
          </dl>

          {hasMoney ? (
            <>
              <h2 className="mb-2">Income by {group}</h2>
              {group !== 'day' && <p className="mb-2">The first and the last {group} count only the days you chose.</p>}
              <IncomeChart key={group + from + to} rows={rows} group={group} />
              <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-4">
                <h2>All numbers</h2>
                <Button look="plain" disabled={loading} onClick={() => saveIncomeReport({ rows, group, from, to })}>
                  <FileDown aria-hidden size={20} /> Download PDF report
                </Button>
              </div>
              <IncomeTable rows={rows} group={group} />
            </>
          ) : (
            <Empty text="No money came in or went out between these days. Choose other dates above." />
          )}
        </div>
      )}

      {rangeIsFine && (
        <section className="mt-14">
          <h2 className="mb-3">Payments and refunds</h2>
          <ReportTransactions key={from + to} from={from} to={to} />
        </section>
      )}
    </>
  )
}
