// FR-34: the admin sees all users and can change a role.
import { Router } from 'express'
import { query, transaction } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { requireLogin, requireRole } from '../shared/check-login.js'
import { readId, readQuery } from '../shared/check-address.js'
import { checkBody, z } from '../shared/check-form.js'

const router = Router()
router.use(requireLogin, requireRole('admin'))

// We name the columns one by one, so password_hash is never sent
const COLUMNS = 'id, name, email, phone, role, points'

router.get('/', async (req, res) => {
  const { search } = readQuery(z.object({
    search: z.string('Type one search text.').trim().max(100, 'Search with 100 letters or fewer.').default(''),
  }), req)

  // In LIKE, % and _ mean "anything". A \ before them makes them normal letters.
  const pattern = '%' + search.replace(/[\\%_]/g, '\\$&') + '%'
  res.json(await query(
    `SELECT ${COLUMNS} FROM users WHERE name LIKE ? OR email LIKE ? OR phone LIKE ? ORDER BY name`,
    [pattern, pattern, pattern]))
})

const roleForm = z.object({ role: z.enum(['player', 'manager', 'admin'], 'Choose player, manager or admin.') })

router.put('/:id/role', checkBody(roleForm), async (req, res) => {
  const id = readId(req.params.id, 'This user was not found.')
  const { role } = req.body
  if (id === req.user.id) throw new AppError(400, 'You cannot change your own role. Ask another admin.')

  await transaction(async (run) => {
    // FOR UPDATE locks these rows until we finish. Without it, two admins could remove
    // each other at the same moment and nobody would be left.
    const admins = await run("SELECT id FROM users WHERE role = 'admin' FOR UPDATE")
    const isAdminNow = admins.some((admin) => admin.id === id)
    if (isAdminNow && role !== 'admin' && admins.length === 1) {
      throw new AppError(409, 'This is the last admin. Make someone else an admin first.')
    }
    await run('UPDATE users SET role = ? WHERE id = ?', [role, id])
  })

  const [user] = await query(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [id])
  if (!user) throw new AppError(404, 'This user was not found.')
  res.json(user)
})

export default router
