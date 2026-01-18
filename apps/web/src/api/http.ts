import { getClientId } from './clientId'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || ''

export async function http<T>(args: {
  method: 'GET' | 'PUT' | 'POST' | 'DELETE'
  path: string
  body?: unknown
}): Promise<T> {
  const clientId = getClientId()
  const res = await fetch(`${API_BASE}${args.path}`, {
    method: args.method,
    headers: {
      'X-Client-Id': clientId,
      ...(args.body ? { 'Content-Type': 'application/json' } : null),
    } as Record<string, string>,
    body: args.body ? JSON.stringify(args.body) : undefined,
  })
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`)
  // Handle "no content" responses (common for update/delete endpoints).
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

