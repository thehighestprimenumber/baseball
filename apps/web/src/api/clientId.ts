const CLIENT_ID_KEY = 'netgym_client_id'

export function getClientId(): string {
  const existing = localStorage.getItem(CLIENT_ID_KEY)
  if (existing) return existing
  const id =
    globalThis.crypto && 'randomUUID' in globalThis.crypto
      ? globalThis.crypto.randomUUID()
      : `anon_${Date.now()}_${Math.random()}`
  localStorage.setItem(CLIENT_ID_KEY, id)
  return id
}

