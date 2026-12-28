// FR-01: make an account, log in, and see or change your own details.
import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { query } from '../shared/db.js'
import { AppError } from '../shared/errors.js'
import { makeToken, requireLogin } from '../shared/check-login.js'
import { checkBody, z } from '../shared/check-form.js'

const router = Router()

// ---------- FR-03: the rules for each field ----------

const nameField = z.string('Enter your name.').trim()
  .min(2, 'Name needs at least 2 letters.')
  .max(60, 'Name can have at most 60 letters.')

const phoneField = z.string('Enter your mobile number.').trim()
  .regex(/^01\d{9}$/, 'Enter an 11 digit mobile number, like 01712345678.')

// Small letters only, so Tanvir@mail.com and tanvir@mail.com are the same account
const emailField = z.string('Enter your email.').trim().toLowerCase()
  .max(120, 'This email is too long.')
  .pipe(z.email('Enter a correct email, like name@example.com.'))

// bcrypt reads only the first 72 characters, so a longer password is refused
const newPasswordField = z.string('Enter a password.')
  .min(8, 'Password needs at least 8 characters.')
  .max(72, 'Password can have at most 72 characters.')

const registerShape = z.object({ name: nameField, email: emailField, phone: phoneField, password: newPasswordField })
const loginShape = z.object({ email: emailField, password: z.string('Enter your password.').min(1, 'Enter your password.') })
const profileShape = z.object({ name: nameField, phone: phoneField })

// Finds a user without the password hash, so the hash can never be sent by mistake
async function getUser(id) {
  const [user] = await query('SELECT id, name, email, phone, role, points FROM users WHERE id = ?', [id])
  return user
}

// ---------- The addresses ----------

router.post('/register', checkBody(registerShape), async (req, res) => {
  const { name, email, phone, password } = req.body

  // NFR-02: save a hash. The real password cannot be read back from it.
  const hash = await bcrypt.hash(password, 10)

  try {
    // The role is written here by us. A "role" sent by the browser is ignored.
    const result = await query(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'player')",
      [name, email, phone, hash])
    const user = await getUser(result.insertId)
    res.status(201).json({ token: makeToken(user), user })
  } catch (error) {
    // The email column is UNIQUE, so MySQL refuses the same email twice
    if (error.code === 'ER_DUP_ENTRY') throw new AppError(409, 'This email already has an account. Log in instead.')
    throw error
  }
})

router.post('/login', checkBody(loginShape), async (req, res) => {
  const { email, password } = req.body
  const [found] = await query('SELECT id, password_hash FROM users WHERE email = ?', [email])

  // compare() makes a hash of the typed password and checks if it fits the saved one
  const isCorrect = found && (await bcrypt.compare(password, found.password_hash))

  // The same message for both mistakes, so nobody can test which emails have an account
  if (!isCorrect) throw new AppError(401, 'Email or password is wrong.')

  const user = await getUser(found.id)
  res.json({ token: makeToken(user), user })
})

// requireLogin has already read the user from the database
router.get('/me', requireLogin, (req, res) => {
  res.json(req.user)
})

router.put('/me', requireLogin, checkBody(profileShape), async (req, res) => {
  await query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [req.body.name, req.body.phone, req.user.id])
  res.json(await getUser(req.user.id))
})

export default router
