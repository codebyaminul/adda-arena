// The only file that connects to MySQL. Every other file uses query() or transaction().
import mysql from 'mysql2/promise'

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  dateStrings: true,     // give dates as text like "2027-01-08", not as Date objects
  decimalNumbers: true,  // give SUM() as a number, not as text
})

// Run one SQL command. Always put values in the list, never inside the SQL text.
// MySQL then treats them only as data, which stops SQL injection.
export async function query(sql, values = []) {
  const [result] = await pool.query(sql, values)
  return result
}

// Run several SQL commands as one unit: all of them are saved, or none of them.
// "run" works like query() but belongs to this unit.
export async function transaction(work) {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const run = async (sql, values = []) => (await connection.query(sql, values))[0]
    const answer = await work(run)
    await connection.commit()
    return answer
  } catch (error) {
    await connection.rollback() // something failed: undo everything
    throw error
  } finally {
    connection.release()
  }
}
