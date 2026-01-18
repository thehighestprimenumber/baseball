export function parseScalar(s: string): unknown {
  const trimmed = s.trim()
  if (!trimmed) return null

  // number (int/float, allow leading minus)
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed)

  return trimmed
}

