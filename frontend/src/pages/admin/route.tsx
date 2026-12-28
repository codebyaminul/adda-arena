// The frame of the admin pages. Only the admin can open it.
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { NeedLogin } from '../../components/shared/NeedLogin'
import { tabStyle } from '../../components/shared/tabs'

export const Route = createFileRoute('/admin')({ component: Frame })

function Frame() {
  return (
    <NeedLogin roles={['admin']}>
      <nav aria-label="Admin pages" className="page-x flex flex-wrap gap-x-7 bg-haze">
        <Link to="/admin" activeOptions={{ exact: true, includeSearch: false }} className={tabStyle}>Income</Link>
        <Link to="/admin/games" className={tabStyle}>Games</Link>
        <Link to="/admin/coupons" className={tabStyle}>Coupons</Link>
        <Link to="/admin/prices" className={tabStyle}>Prices</Link>
        <Link to="/admin/users" className={tabStyle}>Users</Link>
      </nav>
      <div className="page-x py-10"><Outlet /></div>
    </NeedLogin>
  )
}
