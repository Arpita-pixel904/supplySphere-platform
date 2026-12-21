import pg from 'pg';

const { Pool } = pg;

const usePostgres = process.env.USE_POSTGRES === 'true' && Boolean(process.env.DATABASE_URL);

export const pool = usePostgres
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    })
  : null;

export function isPostgresEnabled() {
  return Boolean(pool);
}