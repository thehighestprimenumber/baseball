import type { NextFunction, Request, Response } from 'express'

export class HttpError extends Error {
  status: number
  details?: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.status = status
    this.details = details
  }
}

export function notFound(_req: Request, res: Response) {
  return res.status(404).json({ error: 'not found' })
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details })
  }

  // eslint-disable-next-line no-console
  console.error(err)
  return res.status(500).json({ error: 'internal server error' })
}

