import { describe, expect, it, vi } from 'vitest'
import { Direction, OrderBy } from '@netgym/shared'
import { PlayerService } from './playerService.js'
import type { PlayerRepo, PlayerRecord } from '../repositories/playerRepo.js'

function makeSystemRecord(overrides?: Partial<PlayerRecord>): PlayerRecord {
  return {
    playerId: 'p-rose:1b',
    userId: null,
    playerName: 'P Rose',
    position: '1B',
    description: null,
    hits: 4256,
    homeRun: 160,
    stats: { 'Player name': 'P Rose', position: '1B', Hits: 4256, 'home run': 160 },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

function makeUserRecord(overrides?: Partial<PlayerRecord>): PlayerRecord {
  return {
    playerId: 'p-rose:1b',
    userId: 'user-1',
    playerName: 'P Rose (user)',
    position: '1B',
    description: 'User bio',
    hits: 1,
    homeRun: 2,
    stats: { foo: 'bar' },
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  }
}

function makeRepoMock() {
  return {
    countPlayers: vi.fn(),
    listPlayers: vi.fn(),
    getPlayerRecord: vi.fn(),
    upsertSystemDescription: vi.fn(),
    upsertUserRecord: vi.fn(),
    setUserDescription: vi.fn(),
    resetUserStatsToSystem: vi.fn(),
  } satisfies Record<keyof PlayerRepo, unknown>
}

describe('PlayerService', () => {
  it('listPlayers maps orderBy/direction to repo args and computes offset', async () => {
    const repo = makeRepoMock()
    repo.countPlayers.mockResolvedValue(100)
    repo.listPlayers.mockResolvedValue([
      { id: '1', playerName: 'A', position: null, hits: 1, homeRun: 2 },
    ])

    const service = new PlayerService(repo as unknown as PlayerRepo, vi.fn())
    const out = await service.listPlayers({
      orderBy: OrderBy.Hits,
      direction: Direction.Desc,
      page: 2,
      pageSize: 25,
      userId: 'user-1',
    })

    expect(repo.countPlayers).toHaveBeenCalledTimes(1)
    expect(repo.listPlayers).toHaveBeenCalledWith({
      orderCol: 'hits',
      dir: 'DESC',
      pageSize: 25,
      offset: 25,
      userId: 'user-1',
    })

    expect(out.total).toBe(100)
    expect(out.items).toHaveLength(1)
    expect(out.page).toBe(2)
    expect(out.pageSize).toBe(25)
  })

  it('getPlayerDetail generates and persists LLM description when system description missing', async () => {
    const repo = makeRepoMock()
    repo.getPlayerRecord.mockImplementation(async ({ userId }: { userId?: string }) => {
      if (userId) return null
      return makeSystemRecord({ description: null })
    })

    const generate = vi.fn().mockResolvedValue('LLM bio')
    const service = new PlayerService(repo as unknown as PlayerRepo, generate)

    const out = await service.getPlayerDetail('p-rose:1b', 'user-1')
    expect(out).not.toBeNull()
    expect(generate).toHaveBeenCalledTimes(1)
    expect(repo.upsertSystemDescription).toHaveBeenCalledWith({ playerId: 'p-rose:1b', description: 'LLM bio' })
    expect(out?.descriptions.llm.text).toBe('LLM bio')
    expect(out?.descriptions.default).toBe('LLM bio')
  })

  it('getPlayerDetail prefers user description for default when present', async () => {
    const repo = makeRepoMock()
    repo.getPlayerRecord.mockImplementation(async ({ userId }: { userId?: string }) => {
      if (userId) return makeUserRecord({ description: 'User bio', playerName: 'User Name' })
      return makeSystemRecord({ description: 'LLM bio' })
    })

    const service = new PlayerService(repo as unknown as PlayerRepo, vi.fn())
    const out = await service.getPlayerDetail('p-rose:1b', 'user-1')

    expect(out?.playerName).toBe('User Name')
    expect(out?.descriptions.default).toBe('User bio')
    expect(out?.descriptions.llm.text).toBe('LLM bio')
    expect(out?.descriptions.user.text).toBe('User bio')
  })

  it('getPlayerDetail does not throw if LLM generation fails', async () => {
    const repo = makeRepoMock()
    repo.getPlayerRecord.mockImplementation(async ({ userId }: { userId?: string }) => {
      if (userId) return null
      return makeSystemRecord({ description: null })
    })

    const generate = vi.fn().mockRejectedValue(new Error('boom'))
    const service = new PlayerService(repo as unknown as PlayerRepo, generate)

    const out = await service.getPlayerDetail('p-rose:1b', undefined)
    expect(out).not.toBeNull()
    expect(out?.descriptions.llm.text).toBeNull()
  })

  it('updatePlayer blocks edits without userId and upserts with userId', async () => {
    const repo = makeRepoMock()
    repo.getPlayerRecord.mockImplementation(async ({ userId }: { userId?: string }) => {
      if (userId) return makeUserRecord()
      return makeSystemRecord()
    })

    const service = new PlayerService(repo as unknown as PlayerRepo, vi.fn())

    await expect(service.updatePlayer({ id: 'p-rose:1b' })).resolves.toBe('not_found')

    repo.upsertUserRecord.mockResolvedValue(undefined)
    const out = await service.updatePlayer({
      id: 'p-rose:1b',
      userId: 'user-1',
      playerName: 'New Name',
      hits: null,
      stats: { foo: 'bar' },
    })

    expect(out).toBe('ok')
    expect(repo.upsertUserRecord).toHaveBeenCalledTimes(1)
    expect(repo.upsertUserRecord).toHaveBeenCalledWith(
      expect.objectContaining({
        playerId: 'p-rose:1b',
        userId: 'user-1',
        playerName: 'New Name',
        hits: 1,
        stats: { foo: 'bar' },
        description: 'User bio',
      }),
    )
  })

  it('resetUserStats calls repo reset for existing user record', async () => {
    const repo = makeRepoMock()
    repo.getPlayerRecord.mockImplementation(async ({ userId }: { userId?: string }) => {
      if (userId) return makeUserRecord()
      return makeSystemRecord()
    })

    const service = new PlayerService(repo as unknown as PlayerRepo, vi.fn())

    await expect(service.resetUserStats('p-rose:1b')).resolves.toBe('not_found')

    const out = await service.resetUserStats('p-rose:1b', 'user-1')
    expect(out).toBe('ok')
    expect(repo.resetUserStatsToSystem).toHaveBeenCalledWith({ playerId: 'p-rose:1b', userId: 'user-1' })
  })
})

