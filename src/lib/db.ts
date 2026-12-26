import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";

declare global {
  var __wishlyPgPool: Pool | undefined;
  var __wishlySchemaReady: Promise<void> | undefined;
  var __wishlySchemaVersion: number | undefined;
}

const SCHEMA_VERSION = 3;

export class DatabaseConfigError extends Error {
  constructor(message = "DATABASE_URL no está configurada en las variables de entorno.") {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new DatabaseConfigError(
      "Falta configurar DATABASE_URL en .env.local para conectar con PostgreSQL."
    );
  }

  if (!global.__wishlyPgPool) {
    const useSsl =
      process.env.DATABASE_SSL === "true" ||
      connectionString.includes("sslmode=require") ||
      connectionString.includes("neon.tech") ||
      connectionString.includes("supabase.co");

    global.__wishlyPgPool = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 10,
    });
  }

  return global.__wishlyPgPool;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS usuario (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  username VARCHAR(80) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  wishlist_titulo VARCHAR(160) NOT NULL DEFAULT 'Mi Wishlist',
  wishlist_ocasion VARCHAR(80) NOT NULL DEFAULT 'General',
  wishlist_descripcion TEXT NOT NULL DEFAULT '',
  wishlist_publica BOOLEAN NOT NULL DEFAULT TRUE,
  mostrar_reservados BOOLEAN NOT NULL DEFAULT TRUE,
  wishlist_creada BOOLEAN NOT NULL DEFAULT FALSE,
  share_slug VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE usuario
  ADD COLUMN IF NOT EXISTS mostrar_reservados BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE usuario
  ADD COLUMN IF NOT EXISTS wishlist_creada BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS item (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(200) NOT NULL,
  precio NUMERIC(12, 2),
  moneda VARCHAR(10) NOT NULL DEFAULT 'USD',
  categoria VARCHAR(60) NOT NULL DEFAULT 'Otros',
  prioridad VARCHAR(20) NOT NULL DEFAULT 'media',
  url TEXT,
  imagen_url TEXT,
  notas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wishlist (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  item_id INTEGER NOT NULL REFERENCES item(id) ON DELETE CASCADE,
  reservado_por VARCHAR(120),
  reservado_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT wishlist_usuario_item_unique UNIQUE (usuario_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_wishlist_usuario_id ON wishlist(usuario_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_item_id ON wishlist(item_id);
CREATE INDEX IF NOT EXISTS idx_usuario_share_slug ON usuario(share_slug);
`;

export async function ensureSchema(): Promise<void> {
  const pool = getPool();
  if (!global.__wishlySchemaReady || global.__wishlySchemaVersion !== SCHEMA_VERSION) {
    global.__wishlySchemaVersion = SCHEMA_VERSION;
    global.__wishlySchemaReady = pool
      .query(SCHEMA_SQL)
      .then(() => undefined)
      .catch((err) => {
        global.__wishlySchemaReady = undefined;
        global.__wishlySchemaVersion = undefined;
        throw err;
      });
  }
  await global.__wishlySchemaReady;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  await ensureSchema();
  const pool = getPool();
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  await ensureSchema();
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
