// Used by start.bat. Waits until MySQL is ready, then fills the database if it is still empty.
// It never deletes anything. To start again from zero, use "npm run seed".
import mysql from 'mysql2/promise'

const MINUTES = 20 // the first time, MySQL must be downloaded
const lastTry = Date.now() + MINUTES * 60 * 1000

async function connect() {
  while (Date.now() < lastTry) {
    try {
      return await mysql.createConnection({
        host: process.env.DB_HOST, port: process.env.DB_PORT, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
      })
    } catch {
      await new Promise((done) => setTimeout(done, 2000)) // not ready: wait 2 seconds and try again
    }
  }
  console.log('MySQL did not start. Look at the other window for the reason.')
  process.exit(1)
}

console.log('Waiting for the database...')
const db = await connect()
// The reviews are written last by seed.js. If they are there, the sample data is complete.
let filled = false
try {
  const [rows] = await db.query(`SELECT 1 FROM \`${process.env.DB_NAME}\`.reviews LIMIT 1`)
  filled = rows.length > 0
} catch {
  // No database or no tables yet, so it is not filled
}
await db.end()

if (filled) console.log('The database is ready.')
else await import('./seed.js')
