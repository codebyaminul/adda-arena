// FR-34: the admin sees all users, searches them and changes a role.
// The search text is in the address: /admin/users?search=nusrat
import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/shared/Button'
import { ConfirmBox } from '../../components/admin/ConfirmBox'
import { inputStyle } from '../../components/shared/Field'
import { Empty, ErrorNote, Loading } from '../../components/shared/Notice'
import { useToast } from '../../components/shared/Toast'
import { api } from '../../services/api'
import { useData } from '../../services/useData'
import { useUser } from '../../services/user'
import type { Role, User } from '../../types'

export const Route = createFileRoute('/admin/users')({
  validateSearch: (search): { search?: string } => ({
    search: search.search ? String(search.search) : undefined, // String(): a phone number arrives as a number
  }),
  component: Page,
})

// What each role may do. The admin reads this before giving it to someone.
const roleText: Record<Role, string> = {
  player: 'A player can book seats, join squads and write reviews.',
  manager: 'A manager can open the front desk: check-in, walk-ins, cancelling with refund, squads and tournaments.',
  admin: 'An admin can open everything: income, prices, coupons, games and users.',
}
const roles: Role[] = ['player', 'manager', 'admin']

function Page() {
  const { search = '' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const toast = useToast()
  const { user: me } = useUser()
  const [text, setText] = useState(search)
  const [change, setChange] = useState<{ user: User; role: Role } | null>(null) // waits for "are you sure?"
  const { data: users, error, loading, reload } = useData<User[]>('/users?search=' + encodeURIComponent(search))

  function submit(event: FormEvent) {
    event.preventDefault()
    navigate({ search: { search: text.trim() || undefined } })
  }

  async function saveRole(user: User, role: Role) {
    await api.put(`/users/${user.id}/role`, { role })
    toast(`${user.name} is now ${role === 'admin' ? 'an admin' : `a ${role}`}`)
    setChange(null)
    reload()
  }

  return (
    <>
      <h1 className="mb-6">Users</h1>
      <form onSubmit={submit} role="search" className="mb-8">
        <label htmlFor="user-search" className="mb-1 block font-bold">Name, email or phone</label>
        <div className="flex flex-wrap gap-3">
          <input id="user-search" type="search" maxLength={100} value={text} onChange={(event) => setText(event.target.value)} className={`${inputStyle} sm:max-w-80`} />
          <Button type="submit">Search users</Button>
        </div>
      </form>

      {loading && !users && <Loading />}
      {error && <ErrorNote text={error} onRetry={reload} />}
      {users?.length === 0 && (
        <Empty text={`No user matches "${search}". Check the spelling or show everyone.`}>
          <Button onClick={() => {
            setText('')
            navigate({ search: {} })
          }}>Show all users</Button>
        </Empty>
      )}

      {users && users.length > 0 && (
        <div tabIndex={0} role="region" aria-label="Users" className={`overflow-x-auto ${loading ? 'opacity-50' : ''}`}>
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b-2 border-ink">
              <tr>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4 text-right">Points</th>
                <th className="w-44 py-2 pl-4">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="h-16 border-b border-haze-dark">
                  <td className="pr-4 font-semibold">{user.name}</td>
                  <td className="pr-4">{user.email}</td>
                  <td className="pr-4 tabular-nums">{user.phone}</td>
                  <td className="pr-4 text-right tabular-nums">{user.points}</td>
                  <td className="pl-4">
                    {user.id === me?.id ? (
                      'Admin (you)' // nobody can change their own role
                    ) : (
                      // The box keeps showing the old role until the change is confirmed and saved
                      <select
                        aria-label={`Role of ${user.name}`}
                        value={user.role}
                        onChange={(event) => setChange({ user, role: event.target.value as Role })}
                        className={`${inputStyle} py-1!`}
                      >
                        {roles.map((role) => <option key={role} value={role}>{role[0].toUpperCase() + role.slice(1)}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {change && (
        <ConfirmBox
          title={`Change the role of ${change.user.name}?`}
          button={`Make ${change.role}`}
          onClose={() => setChange(null)}
          work={() => saveRole(change.user, change.role)}
        >
          <p>From {change.user.role} to <strong>{change.role}</strong>.</p>
          <p className="mt-2">{roleText[change.role]}</p>
        </ConfirmBox>
      )}
    </>
  )
}
