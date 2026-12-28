// Zones, prices and opening times. Everyone can read them, only the admin can change a price.
import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

router.get('/zones', async (req, res) => {
  res.json(await query('SELECT * FROM zones ORDER BY id'))
})

router.get('/slots', async (req, res) => {
  res.json(await query('SELECT * FROM slots ORDER BY start_time'))
})

export default router
