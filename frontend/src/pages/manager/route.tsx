// The frame of the front desk pages. Managers and admins can open it.
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { tabStyle } from '../../components/shared/tabs'

export const Route = createFileRoute('/manager')({ component: Frame })

function Frame() {
  return (
    <NeedLogin roles={['manager', 'admin']}>
      <nav aria-label="Front desk pages" className="page-x flex flex-wrap gap-x-7 bg-haze">
        <Link to="/manager" activeOptions={{ exact: true, includeSearch: false }} className={tabStyle}>Bookings</Link>
        <Link to="/manager/squads" className={tabStyle}>Squads</Link>
        <Link to="/manager/tournaments" className={tabStyle}>Tournaments</Link>
      </nav>
      <div className="page-x py-10"><Outlet /></div>
    </NeedLogin>
  )
}
