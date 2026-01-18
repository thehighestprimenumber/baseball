import { Direction, OrderBy } from '@netgym/shared'
import type { PlayerDetailResponse, PlayerRow } from '@netgym/shared'
import type { PlayerRecord, PlayerRepo } from '../repositories/playerRepo.js'

export type ListPlayersResult = {
  items: PlayerRow[]
  page: number
  pageSize: number
  total: number
}

export type GeneratePlayerDescription = (args: {
  playerName: string
  position: string | null
  hits: number | null
  homeRun: number | null
  stats: Record<string, unknown>
}) => Promise<string>

export class PlayerService {
  constructor(
    private repo: PlayerRepo,
    private generate: GeneratePlayerDescription,
  ) {}

  async listPlayers(args: {
    orderBy: OrderBy
    direction: Direction
    page: number
    pageSize: number
    userId?: string
  }): Promise<ListPlayersResult> {
    const orderCol = args.orderBy === OrderBy.HomeRun ? 'home_run' : 'hits'
    const dir = args.direction === Direction.Asc ? 'ASC' : 'DESC'
    const offset = (args.page - 1) * args.pageSize

    const [total, items] = await Promise.all([
      this.repo.countPlayers(),
      this.repo.listPlayers({ orderCol, dir, pageSize: args.pageSize, offset, userId: args.userId }),
    ])

    return { items, page: args.page, pageSize: args.pageSize, total }
  }

  async getPlayerDetail(id: string, userId?: string): Promise<PlayerDetailResponse | null> {
    const systemData = await this.repo.getPlayerRecord({ playerId: id })
    if (!systemData) return null
    const userData = userId ? await this.repo.getPlayerRecord({ playerId: id, userId }) : null

    // LLM description is stored on the system row only.
    let systemDesc = systemData.description
    if (!systemDesc) {
      try {
        systemDesc = await this.generate({
          playerName: systemData.playerName,
          position: systemData.position,
          hits: systemData.hits,
          homeRun: systemData.homeRun,
          stats: systemData.stats,
        })
        await this.repo.upsertSystemDescription({ playerId: id, description: systemDesc })
      } catch {
        // If LLM fails, still return player + any user description.
      }
    }

    const effective: PlayerRecord = userData ?? systemData
    const defaultDescription = userData?.description ?? systemDesc ?? null

    return {
      id: systemData.playerId,
      playerName: effective.playerName,
      position: effective.position,
      hits: effective.hits,
      homeRun: effective.homeRun,
      stats: effective.stats,
      descriptions: {
        llm: { text: systemDesc ?? null, updatedAt: systemData.updatedAt ?? null },
        user: { text: userData?.description ?? null, updatedAt: userData?.updatedAt ?? null },
        default: defaultDescription,
      },
      hasUserOverride: Boolean(userData),
    }
  }

  async updatePlayer(args: {
    id: string
    userId?: string
    playerName?: string
    position?: string | null
    hits?: number | null
    homeRun?: number | null
    stats?: Record<string, unknown>
  }): Promise<'not_found' | 'ok'> {
    const systemRecord = await this.repo.getPlayerRecord({ playerId: args.id })
    if (!systemRecord) return 'not_found'
    if (!args.userId) return 'not_found' // no user scope => block edits to system rows
    const userRecord = await this.repo.getPlayerRecord({ playerId: args.id, userId: args.userId })
    const baseRecord = userRecord ?? systemRecord

    const baseRecordStats: Record<string, unknown> = args.stats ? { ...args.stats } : { ...baseRecord.stats }



    type FieldName = 'playerName' | 'position' | 'hits' | 'homeRun'

    function resolve(field: 'playerName'): string
    function resolve(field: 'position'): string | null
    function resolve(field: 'hits' | 'homeRun'): number | null
    function resolve(field: FieldName): string | number | null {
          return args[field] ?? baseRecord[field]
    }

    await this.repo.upsertUserRecord({
      playerId: args.id,
      userId: args.userId,
      playerName: resolve('playerName'),
      position: resolve('position'),
      hits: resolve('hits'),
      homeRun: resolve('homeRun'),
      stats: baseRecordStats,
      description: userRecord?.description ?? null,
    })
    return 'ok'
  }

  async setUserDescription(playerId: string, userId: string | undefined, text: string): Promise<void> {
    if (!userId) return
    const systemRecord = await this.repo.getPlayerRecord({ playerId })
    if (!systemRecord) return
    const userRecord = await this.repo.getPlayerRecord({ playerId, userId })

    const baseRecord = userRecord ?? systemRecord
    await this.repo.upsertUserRecord({
      playerId,
      userId,
      playerName: baseRecord.playerName,
      position: baseRecord.position,
      hits: baseRecord.hits,
      homeRun: baseRecord.homeRun,
      stats: baseRecord.stats,
      description: text,
    })
  }

  async clearUserDescription(playerId: string, userId?: string): Promise<void> {
    if (!userId) return
    const user = await this.repo.getPlayerRecord({ playerId, userId })
    if (!user) return
    await this.repo.setUserDescription({ playerId, userId, description: null })
  }

  async resetUserStats(playerId: string, userId?: string): Promise<'not_found' | 'ok'> {
    const system = await this.repo.getPlayerRecord({ playerId })
    if (!system) return 'not_found'
    if (!userId) return 'not_found'
    const user = await this.repo.getPlayerRecord({ playerId, userId })
    if (!user) return 'ok'

    // Reset user stats to system stats, but keep user description.
    await this.repo.resetUserStatsToSystem({ playerId, userId })
    return 'ok'
  }
}

