// Puts the server together: which address goes to which file.
import { existsSync } from 'node:fs'
import path from 'node:path'
import express from 'express'
import ask from './ask/ask.routes.js'
import auth from './account/account.routes.js'
import bookings from './booking/bookings.routes.js'
import cafe from './booking/cafe.routes.js'
import coupons from './admin/coupons.routes.js'
import desk from './manager/desk.routes.js'
import games from './games/games.routes.js'
import payments from './booking/payments.routes.js'
import reports from './admin/reports.routes.js'
import reviews from './games/reviews.routes.js'
import squads from './squads/squads.routes.js'
import tournaments from './tournaments/tournaments.routes.js'
import users from './admin/users.routes.js'
import wishlist from './games/wishlist.routes.js'

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '50kb' }))
app.use(express.urlencoded({ extended: false })) // SSLCommerz sends its answer in this form

app.use('/api/auth', auth)
app.use('/api/games', games)
app.use('/api/wishlist', wishlist)
app.use('/api/reviews', reviews)
app.use('/api/bookings', bookings)
app.use('/api/payments', payments)
app.use('/api/squads', squads)
app.use('/api/tournaments', tournaments)
app.use('/api/ask', ask)
app.use('/api/desk', desk)
app.use('/api/reports', reports)
app.use('/api/users', users)
app.use('/api/coupons', coupons)
app.use('/api', cafe)

app.use('/api', (req, res) => res.status(404).json({ message: 'This address does not exist.' }))

// After "npm run build" the server also gives out the finished website
const website = path.resolve(import.meta.dirname, '../../frontend/dist')
if (existsSync(website)) {
  app.use(express.static(website))
  app.use((req, res) => res.sendFile('index.html', { root: website }))
}

// Every error ends here. Expected errors show their message, others stay private.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'The server could not read this request.' })
  if (error.status && error.status < 500) return res.status(error.status).json({ message: error.message })
  console.error(error)
  res.status(500).json({ message: 'Something went wrong on our side. Try again.' })
})

export default app
