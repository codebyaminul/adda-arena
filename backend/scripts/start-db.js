// Starts MySQL from the project folder (database/.mysql), so nothing is installed on Windows.
// Keep this window open while you use the site. Ctrl+C stops it.
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, renameSync } from 'node:fs'
import path from 'node:path'

const VERSION = 'mysql-8.4.10-winx64'
const folder = path.resolve(import.meta.dirname, '../../database/.mysql')
const server = path.join(folder, 'server')
const data = path.join(folder, 'data')
const temp = path.join(folder, 'temp') // MySQL's own place for temporary files
const mysqld = path.join(server, 'bin', 'mysqld.exe')
const port = process.env.DB_PORT || '3307'

// First time only: download MySQL from mysql.com (about 280 MB)
if (!existsSync(mysqld)) {
  console.log('Downloading MySQL. This happens only once.')
  mkdirSync(folder, { recursive: true })
  const zip = path.join(folder, 'mysql.zip')
  execFileSync('curl.exe', ['-fL', '-o', zip, `https://cdn.mysql.com/archives/mysql-8.4/${VERSION}.zip`], { stdio: 'inherit' })
  execFileSync('C:/Windows/System32/tar.exe', ['-xf', zip, '-C', folder], { stdio: 'inherit' })
  renameSync(path.join(folder, VERSION), server)
  rmSync(zip)
}

mkdirSync(temp, { recursive: true })
const places = ['--no-defaults', `--basedir=${server}`, `--datadir=${data}`, `--tmpdir=${temp}`]

// First time only: make an empty data folder
if (!existsSync(data)) {
  console.log('Preparing the database folder...')
  execFileSync(mysqld, [...places, '--initialize-insecure', '--console'], { stdio: 'inherit' })
}

// 127.0.0.1 means only this computer can connect
console.log(`Starting MySQL on port ${port}. Keep this window open.`)
const mysql = spawn(mysqld, [...places, `--port=${port}`, '--bind-address=127.0.0.1', '--mysqlx=0', '--console'], { stdio: 'inherit' })
mysql.on('exit', (code) => process.exit(code ?? 0))
