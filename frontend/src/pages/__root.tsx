// The frame around every page: menu, page, footer.
import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { buttonStyle } from '../components/shared/Button'
import { Footer } from '../components/shared/Footer'
import { Header } from '../components/shared/Header'
import { ReminderBar } from '../components/shared/ReminderBar'

export const Route = createRootRoute({ component: Frame, notFoundComponent: NotFound })

function Frame() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <ReminderBar />
      <main className="grow">
        <Outlet /> {/* the page goes here */}
      </main>
      <Footer />
    </div>
  )
}

function NotFound() {
  return (
    <div className="page-x py-16">
      <h1>This page does not exist</h1>
      <p className="mt-3 mb-6">The link may be old or typed wrong.</p>
      <Link to="/" className={buttonStyle()}>Go to the home page</Link>
    </div>
  )
}
