import type { Pool } from 'pg'
import type { PlayerRow } from '@netgym/shared'

export type PlayerRecord = {
  playerId: string
  userId: string | null
  playerName: string
  position: string | null
  description: string | null
  hits: number | null
  homeRun: number | null
  stats: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export class PlayerRepo {
  constructor(private pool: Pool) {}

  async countPlayers(): Promise<number> {
    const totalRes = await this.pool.query<{ total: string }>(
      'SELECT COUNT(*)::text as total FROM players WHERE user_id IS NULL',
    )
    return Number(totalRes.rows[0]?.total ?? '0')
  }

  async listPlayers(args: {
    orderCol: 'hits' | 'home_run'
    dir: 'ASC' | 'DESC'
    pageSize: number
    offset: number
    userId?: string
  }): Promise<PlayerRow[]> {
    const orderExpr = args.orderCol === 'home_run' ? 'COALESCE(u.home_run, s.home_run)' : 'COALESCE(u.hits, s.hits)'

    const result = await this.pool.query<PlayerRow>(
      `SELECT s.player_id as "id",
              COALESCE(u.player_name, s.player_name) as "playerName",
              COALESCE(u.position, s.position) as "position",
              COALESCE(u.hits, s.hits) as "hits",
              COALESCE(u.home_run, s.home_run) as "homeRun",
              COALESCE(u.stats, s.stats) as "stats"
       FROM players s
       LEFT JOIN players u
         ON u.player_id = s.player_id AND u.user_id = $3
       WHERE s.user_id IS NULL
       ORDER BY ${orderExpr} ${args.dir} NULLS LAST, COALESCE(u.player_name, s.player_name) ASC
       LIMIT $1 OFFSET $2`,
      [args.pageSize, args.offset, args.userId ?? null],
    )

    return result.rows
  }

  async getPlayerRecord(args: {
    playerId: string
    userId?: string
  }): Promise<PlayerRecord | null> {
    const res = await this.pool.query<PlayerRecord>(
      `SELECT player_id as "playerId",
              user_id as "userId",
              player_name as "playerName",
              position,
              description,
              hits,
              home_run as "homeRun",
              stats,
              created_at as "createdAt",
              updated_at as "updatedAt"
       FROM players
       WHERE player_id = $1
         AND (($2::text IS NULL AND user_id IS NULL) OR user_id = $2)`,
      [args.playerId, args.userId ?? null],
    )
    return res.rows[0] ?? null
  }

  async upsertSystemDescription(args: { playerId: string; description: string }): Promise<void> {
    await this.pool.query(
      `UPDATE players
       SET description = $2
       WHERE player_id = $1 AND user_id IS NULL`,
      [args.playerId, args.description],
    )
  }

  async upsertUserRecord(args: {
    playerId: string
    userId: string
    playerName: string
    position: string | null
    hits: number | null
    homeRun: number | null
    stats: Record<string, unknown>
    description: string | null
  }): Promise<void> {
    await this.pool.query(
      `INSERT INTO players (player_id, user_id, player_name, position, description, hits, home_run, stats)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
       ON CONFLICT (player_id, user_id) WHERE user_id IS NOT NULL DO UPDATE SET
         player_name = EXCLUDED.player_name,
         position = EXCLUDED.position,
         description = COALESCE(players.description, EXCLUDED.description),
         hits = EXCLUDED.hits,
         home_run = EXCLUDED.home_run,
         stats = EXCLUDED.stats`,
      [
        args.playerId,
        args.userId,
        args.playerName,
        args.position,
        args.description,
        args.hits,
        args.homeRun,
        JSON.stringify(args.stats),
      ],
    )
  }

  async setUserDescription(args: { playerId: string; userId: string; description: string | null }): Promise<void> {
    await this.pool.query(
      `UPDATE players
       SET description = $2
       WHERE player_id = $1 AND user_id = $3`,
      [args.playerId, args.description, args.userId],
    )
  }

  async resetUserStatsToSystem(args: { playerId: string; userId: string }): Promise<void> {
    await this.pool.query(
      `UPDATE players u
       SET player_name = s.player_name,
           position = s.position,
           hits = s.hits,
           home_run = s.home_run,
           stats = s.stats
       FROM players s
       WHERE u.player_id = $1
         AND u.user_id = $2
         AND s.player_id = $1
         AND s.user_id IS NULL`,
      [args.playerId, args.userId],
    )
  }
}

