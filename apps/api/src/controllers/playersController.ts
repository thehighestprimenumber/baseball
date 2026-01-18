import type { Request, Response } from 'express'
import { z } from 'zod'
import { Direction, OrderBy } from '@netgym/shared'
import { HttpError } from '../middleware/errors.js'
import type { PlayerService } from '../services/playerService.js'

function firstParam(v: unknown): string | null {
  if (typeof v === 'string') return v
  if (Array.isArray(v) && typeof v[0] === 'string') return v[0]
  return null
}

const listQuerySchema = z.object({
  orderBy: z.enum(OrderBy).default(OrderBy.Hits),
  direction: z.enum(Direction).default(Direction.Desc),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(25),
})

const updatePlayerSchema = z
  .object({
    playerName: z.string().min(1).optional(),
    position: z.string().min(1).nullable().optional(),
    hits: z.number().int().nullable().optional(),
    homeRun: z.number().int().nullable().optional(),
    stats: z.record(z.string(), z.unknown()).optional(),
  })
  .strict()

const userDescriptionSchema = z.object({ text: z.string().min(1) }).strict()

export function playersController(service: PlayerService) {
  return {
    list: async (req: Request, res: Response) => {
      const parsed = listQuerySchema.safeParse(req.query)
      if (!parsed.success) throw new HttpError(400, 'invalid query', parsed.error.flatten())
      const q = parsed.data
      const result = await service.listPlayers({ ...q, userId: req.clientId })
      return res.json(result)
    },

    detail: async (req: Request, res: Response) => {
      const id = firstParam(req.params.id)
      if (!id) throw new HttpError(400, 'missing id')
      const detail = await service.getPlayerDetail(id, req.clientId)
      if (!detail) throw new HttpError(404, 'not found')
      return res.json(detail)
    },

    update: async (req: Request, res: Response) => {
      const id = firstParam(req.params.id)
      if (!id) throw new HttpError(400, 'missing id')
      const parsed = updatePlayerSchema.safeParse(req.body)
      if (!parsed.success) throw new HttpError(400, 'invalid body', parsed.error.flatten())

      const out = await service.updatePlayer({ id, userId: req.clientId, ...parsed.data })
      if (out === 'not_found') throw new HttpError(404, 'not found')
      return res.sendStatus(204)
    },

    setUserDescription: async (req: Request, res: Response) => {
      const id = firstParam(req.params.id)
      if (!id) throw new HttpError(400, 'missing id')
      const parsed = userDescriptionSchema.safeParse(req.body)
      if (!parsed.success) throw new HttpError(400, 'invalid body', parsed.error.flatten())
      await service.setUserDescription(id, req.clientId, parsed.data.text)
      return res.sendStatus(204)
    },

    clearUserDescription: async (req: Request, res: Response) => {
      const id = firstParam(req.params.id)
      if (!id) throw new HttpError(400, 'missing id')
      await service.clearUserDescription(id, req.clientId)
      return res.sendStatus(204)
    },

    reset: async (req: Request, res: Response) => {
      const id = firstParam(req.params.id)
      if (!id) throw new HttpError(400, 'missing id')
      const out = await service.resetUserStats(id, req.clientId)
      if (out === 'not_found') throw new HttpError(404, 'not found')
      return res.sendStatus(204)
    },
  }
}

