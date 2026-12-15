import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { Pool } from 'pg';

export interface DbClient {
  query: <T = Record<string, any>>(sql: string, params?: any[]) => Promise<{ rows: T[]; rowCount: number }>;
  exec: (sql: string) => Promise<void>;
}

export interface DbAuthContext {
  userId?: number | null;
  role?: 'farmer' | 'worker' | 'admin' | 'public';
  bypassRls?: boolean;
}

let pgliteInstance: PGlite | null = null;
let pgPool: Pool | null = null;
let initialized = false;

const BASE_DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'shetkari-mitra')
  : path.resolve(process.cwd(), 'data');
const DATA_DIR = path.join(BASE_DATA_DIR, 'pgdata');
const UPLOADS_DIR = path.join(BASE_DATA_DIR, 'uploads');

export function ensureDataDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function getUploadsDir() {
  ensureDataDirs();
  return UPLOADS_DIR;
}

async function getEngine(): Promise<{ type: 'pg'; pool: Pool } | { type: 'pglite'; db: PGlite }> {
  if (process.env.DATABASE_URL) {
    if (!pgPool) {
      const isLocal =
        process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1');
      pgPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: isLocal ? false : { rejectUnauthorized: false },
      });
    }
    return { type: 'pg', pool: pgPool };
  }
  if (!pgliteInstance) {
    ensureDataDirs();
    pgliteInstance = new PGlite(DATA_DIR);
    await pgliteInstance.waitReady;
  }
  return { type: 'pglite', db: pgliteInstance };
}

export async function initDatabase(): Promise<void> {
  if (initialized) return;
  const schemaPath = path.resolve(process.cwd(), 'supabase', 'migrations', '001_initial_schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  const engine = await getEngine();
  if (engine.type === 'pg') {
    await engine.pool.query(schemaSql);
  } else {
    await engine.db.exec(schemaSql);
  }
  initialized = true;
}

// Serialize PGlite transactions because PGlite is single-connection WASM Postgres
let pgliteMutex: Promise<void> = Promise.resolve();

export async function withDbContext<T>(
  ctx: DbAuthContext,
  fn: (client: DbClient) => Promise<T>
): Promise<T> {
  await initDatabase();
  const engine = await getEngine();

  const runInTx = async (rawQuery: (sql: string, params?: any[]) => Promise<{ rows: any[]; rowCount: number }>, rawExec: (sql: string) => Promise<void>) => {
    const client: DbClient = {
      query: rawQuery,
      exec: rawExec,
    };

    await rawQuery('BEGIN');
    try {
      await rawQuery(`SELECT set_config('app.bypass_rls', $1, true)`, [ctx.bypassRls ? 'on' : 'off']);
      await rawQuery(`SELECT set_config('app.current_user_id', $1, true)`, [ctx.userId ? String(ctx.userId) : '']);
      await rawQuery(`SELECT set_config('app.current_user_role', $1, true)`, [ctx.role || 'public']);

      const result = await fn(client);
      await rawQuery('COMMIT');
      return result;
    } catch (err) {
      await rawQuery('ROLLBACK').catch(() => {});
      throw err;
    }
  };

  if (engine.type === 'pg') {
    const pgClient = await engine.pool.connect();
    try {
      return await runInTx(
        async (sql, params) => {
          const res = await pgClient.query(sql, params);
          return { rows: res.rows, rowCount: res.rowCount ?? res.rows.length };
        },
        async (sql) => {
          await pgClient.query(sql);
        }
      );
    } finally {
      pgClient.release();
    }
  } else {
    let release!: () => void;
    const prev = pgliteMutex;
    pgliteMutex = new Promise<void>((res) => {
      release = res;
    });
    await prev;
    try {
      return await runInTx(
        async (sql, params) => {
          const res = await engine.db.query(sql, params);
          return { rows: res.rows as any[], rowCount: res.affectedRows ?? res.rows.length };
        },
        async (sql) => {
          await engine.db.exec(sql);
        }
      );
    } finally {
      release();
    }
  }
}
