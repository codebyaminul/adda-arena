// Makes backend/.env from .env.example with a random secret. Does nothing if .env exists.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import path from 'node:path'

const folder = path.resolve(import.meta.dirname, '..')
const envFile = path.join(folder, '.env')

if (existsSync(envFile)) {
  console.log('backend/.env is already there.')
} else {
  const example = readFileSync(path.join(folder, '.env.example'), 'utf8')
  writeFileSync(envFile, example.replace('JWT_SECRET=change-me', 'JWT_SECRET=' + randomBytes(32).toString('hex')))
  console.log('Made backend/.env')
}
