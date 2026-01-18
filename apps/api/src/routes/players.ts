import { Router } from 'express'
import type { PlayerService } from '../services/playerService.js'
import { playersController } from '../controllers/playersController.js'

export function playersRouter(service: PlayerService) {
  const router = Router()
  const c = playersController(service)

  router.get('/', (req, res, next) => void c.list(req, res).catch(next))
  router.get('/:id', (req, res, next) => void c.detail(req, res).catch(next))
  router.put('/:id', (req, res, next) => void c.update(req, res).catch(next))
  router.put('/:id/user-description', (req, res, next) => void c.setUserDescription(req, res).catch(next))
  router.delete('/:id/user-description', (req, res, next) => void c.clearUserDescription(req, res).catch(next))
  router.post('/:id/reset', (req, res, next) => void c.reset(req, res).catch(next))

  return router
}

