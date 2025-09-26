import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  // Keep this throw on server only; in client bundles it will be tree-shaken.
  throw new Error('DATABASE_URL is not set. Add it to your .env file.')
}

// Supabase Postgres requires SSL. When using a connection string with
// `sslmode=require`, pg will negotiate automatically. This explicit config
// works well across local/dev.
const pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } })

export const db = drizzle(pool)
