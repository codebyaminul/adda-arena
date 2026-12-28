// The menu at the top of every page. It shows different links for each role.
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useUser } from '../../services/user'

const linkStyle = 'flex min-h-11 items-center font-semibold underline-offset-[6px] hover:underline aria-[current=page]:underline aria-[current=page]:decoration-[3px]'

export function Header() {
  const { user, logOut } = useUser()
  const [open, setOpen] = useState(false) // the phone menu

  return (
    <header className="page-x bg-brand py-3">
      <nav aria-label="Main menu" className="flex flex-wrap items-center justify-between gap-x-8">
        <Link to="/" className="flex min-h-11 items-center text-[26px] font-extrabold tracking-tight [font-stretch:125%]">
          Adda Arena
        </Link>

        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="grid size-11 place-items-center lg:hidden">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>

        {/* On a phone the links are hidden until the menu button is pressed */}
        <ul onClick={() => setOpen(false)} className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-x-7 pb-2 lg:flex lg:w-auto lg:flex-row lg:pb-0`}>
          <li><Link to="/book" className={linkStyle}>Book</Link></li>
          <li><Link to="/games" className={linkStyle}>Games</Link></li>
          <li><Link to="/squads" className={linkStyle}>Squads</Link></li>
          <li><Link to="/tournaments" className={linkStyle}>Tournaments</Link></li>
          <li><Link to="/ask" className={linkStyle}>Ask Adda</Link></li>

          {user?.role === 'player' && <li><Link to="/bookings" className={linkStyle}>My bookings</Link></li>}
          {(user?.role === 'manager' || user?.role === 'admin') && <li><Link to="/manager" className={linkStyle}>Front desk</Link></li>}
          {user?.role === 'admin' && <li><Link to="/admin" className={linkStyle}>Admin</Link></li>}

          {user ? (
            <>
              <li><Link to="/account" className={linkStyle}>{user.name.split(' ')[0]}</Link></li>
              <li><button type="button" onClick={logOut} className={linkStyle}>Log out</button></li>
            </>
          ) : (
            <li><Link to="/login" className={linkStyle}>Log in</Link></li>
          )}
        </ul>
      </nav>
    </header>
  )
}
