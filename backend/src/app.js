// Puts the server together: which address goes to which file.
import { existsSync } from 'node:fs'
import path from 'node:path'
import express from 'express'
import ask from './routes/ask.js'
import auth from './routes/auth.js'
import bookings from './routes/bookings.js'
import cafe from './routes/cafe.js'
import coupons from './routes/coupons.js'
import desk from './routes/desk.js'
import games from './routes/games.js'
import payments from './routes/payments.js'
import reports from './routes/reports.js'
import reviews from './routes/reviews.js'
import squads from './routes/squads.js'
import tournaments from './routes/tournaments.js'
import users from './routes/users.js'
import wishlist from './routes/wishlist.js'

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
