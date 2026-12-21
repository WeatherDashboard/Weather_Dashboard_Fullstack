import { execSync } from 'node:child_process'
import pg from 'pg'

export default async function setup() {
  const databaseUrl = new URL(process.env.DATABASE_URL)
  const databaseName = databaseUrl.pathname.slice(1)

  if (!databaseName.endsWith('_test')) {
    throw new Error('Tests must use a database whose name ends with _test. Check server/.env.test.')
  }

  const adminUrl = new URL(databaseUrl)
  adminUrl.pathname = '/postgres'
  adminUrl.search = ''

  const client = new pg.Client({ connectionString: adminUrl.toString() })
  await client.connect()

  const result = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName])

  if (result.rowCount === 0) {
    await client.query(`CREATE DATABASE "${databaseName}"`)
  }

  await client.end()

  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env })
}
