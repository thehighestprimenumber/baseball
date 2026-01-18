import type { NextFunction, Request, Response } from 'express'

const HEADER_NAME = 'x-client-id'

function isReasonableId(v: string) {
  // Keep it permissive and lean: accept UUIDs or any short token.
  return v.length >= 8 && v.length <= 128
}

export function clientIdMiddleware(req: Request, _res: Response, next: NextFunction) {
  const raw = req.headers[HEADER_NAME]
  const value = Array.isArray(raw) ? raw[0] : raw
  if (typeof value === 'string' && isReasonableId(value)) {
    req.clientId = value
  }
  next()
}

