import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from './pool.js'

type RawPlayer = Record<string, unknown>

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function toInt(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v)
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Math.trunc(Number(v))
  return null
}

async function runMigrations() {
  const dirname = path.dirname(fileURLToPath(import.meta.url))
  const migrationsDir = path.resolve(dirname, '../../migrations')
  const files = (await fs.readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort()

  for (const file of files) {
    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8')
    await pool.query('BEGIN')
    try {
      await pool.query(sql)
      await pool.query('COMMIT')
      // eslint-disable-next-line no-console
      console.log(`[db] ran ${file}`)
    } catch (err) {
      await pool.query('ROLLBACK')
      // eslint-disable-next-line no-console
      console.error(`[db] failed ${file}`)
      throw err
    }
  }
}

async function fetchDataset(): Promise<RawPlayer[]> {
  const datasetUrl = process.env.BASEBALL_DATA_URL
  if (!datasetUrl) throw new Error('BASEBALL_DATA_URL is required')
  const res = await fetch(
    datasetUrl,
  )
  if (!res.ok) throw new Error(`dataset fetch failed: ${res.status}`)
  const json = await res.json()
  if (!Array.isArray(json)) throw new Error('dataset is not a JSON array')
  return json as RawPlayer[]
}

async function insertSystemPlayer(raw: RawPlayer) {
  const playerName = String(raw['Player name'] ?? '').trim()
  if (!playerName) return

  const position = raw['position'] ? String(raw['position']).trim() : null
  const hits = toInt(raw['Hits'])
  const homeRun = toInt(raw['home run'])
  const playerId = `${slugify(playerName)}:${slugify(position ?? 'unknown')}`

  await pool.query(
    `
    INSERT INTO players (player_id, user_id, player_name, position, description, hits, home_run, stats)
    VALUES ($1, NULL, $2, $3, NULL, $4, $5, $6::jsonb)
    ON CONFLICT (player_id) WHERE user_id IS NULL
    DO NOTHING
    `,
    [playerId, playerName, position, hits, homeRun, JSON.stringify(raw)],
  )
}

async function seedIfEmpty() {
  const rows = await fetchDataset()
  // eslint-disable-next-line no-console
  console.log(`[db] seeding ${rows.length} players (idempotent)`)
  for (const r of rows) {
    await insertSystemPlayer(r)
  }
  // eslint-disable-next-line no-console
  console.log('[db] seed done')
}

async function main() {
  await runMigrations()
  await seedIfEmpty()
}

main()
  .then(() => pool.end())
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error(err)
    await pool.end()
    process.exit(1)
  })

