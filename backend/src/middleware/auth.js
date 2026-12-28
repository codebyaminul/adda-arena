// FR-01, FR-02: who is asking, and are they allowed?
import jwt from 'jsonwebtoken'
import { query } from '../db.js'
import { AppError } from '../errors.js'

export const makeToken = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })

// Put this before a route that needs login. After it, req.user is the logged-in person.
export async function requireLogin(req, res, next) {
  const token = (req.headers.authorization ?? '').replace('Bearer ', '')
  let data
  try {
    data = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new AppError(401, 'Log in to continue.')
  }
  // Read the user again each time, so a changed role works at once
  const [user] = await query('SELECT id, name, email, phone, role, points FROM users WHERE id = ?', [data.id])
  if (!user) throw new AppError(401, 'Log in to continue.')
  req.user = user
  next()
}

// Put this after requireLogin. Example: router.get('/', requireLogin, requireRole('admin'), ...)
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new AppError(403, 'Your account cannot open this.')
    next()
  }
}
