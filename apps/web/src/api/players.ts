import type { Direction, OrderBy, PlayerDetailResponse, PlayerListResponse } from '@netgym/shared'
import { http } from './http'

export async function listPlayers(args: {
  orderBy: OrderBy
  direction: Direction
  page: number
  pageSize: number
}): Promise<PlayerListResponse> {
  const { orderBy, direction, page, pageSize } = args
  return await http<PlayerListResponse>({
    method: 'GET',
    path: `/api/players?orderBy=${orderBy}&direction=${direction}&page=${page}&pageSize=${pageSize}`,
  })
}

export async function getPlayer(id: string): Promise<PlayerDetailResponse> {
  return await http<PlayerDetailResponse>({ method: 'GET', path: `/api/players/${id}` })
}

export async function updatePlayer(id: string, body: unknown): Promise<void> {
  await http<void>({ method: 'PUT', path: `/api/players/${id}`, body })
}

export async function setUserDescription(id: string, text: string): Promise<void> {
  await http<void>({ method: 'PUT', path: `/api/players/${id}/user-description`, body: { text } })
}

export async function clearUserDescription(id: string): Promise<void> {
  await http<void>({ method: 'DELETE', path: `/api/players/${id}/user-description` })
}

export async function resetUserStats(id: string): Promise<void> {
  await http<void>({ method: 'POST', path: `/api/players/${id}/reset` })
}

