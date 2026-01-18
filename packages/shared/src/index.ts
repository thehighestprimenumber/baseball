export enum OrderBy {
  Hits = 'hits',
  HomeRun = 'homeRun',
}

export enum Direction {
  Asc = 'asc',
  Desc = 'desc',
}

export const DEFAULT_PAGE_SIZE = 25
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const

// Shared API DTOs (wire format)
export type PlayerRow = {
  id: string
  playerName: string
  position: string | null
  hits: number | null
  homeRun: number | null
  stats: Record<string, unknown>
}

export type PlayerListResponse = {
  items: PlayerRow[]
  page: number
  pageSize: number
  total: number
}

export type PlayerDetailResponse = PlayerRow & {
  descriptions: {
    llm: { text: string | null; updatedAt: string | null }
    user: { text: string | null; updatedAt: string | null }
    default: string | null
  }
  hasUserOverride: boolean
}

