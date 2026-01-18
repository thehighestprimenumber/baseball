import type { PlayerRow } from '@netgym/shared'

// This file is the "adapter layer" between:
// - API/domain shape: PlayerRow (includes typed top-level fields + stats JSON)
// - UI needs: a table-friendly structure (columns + per-row string cell values)
//
// The goal is to keep PlayersTableView purely presentational: it renders a model and knows nothing
// about stats key selection, ordering, canonical overrides, or formatting.

export type PlayersTableColumn = {
  // Stable key used for React rendering and lookups
  key: string
  // Human-readable header label (currently same as key)
  label: string
  // Used to align numeric columns and display consistent formatting
  isNumeric: boolean
}

export type PlayersTableModel = {
  // Column definitions in display order
  columns: PlayersTableColumn[]
  // Row id + string values aligned by index with `columns`
  rows: Array<{ id: string; values: string[] }>
}

// Format numeric values for compact table display.
// - ints: 1,234
// - floats: 1.234 (up to 3 decimals)
function formatNumber(n: number): string {
  const opts = Number.isInteger(n) ? undefined : ({ maximumFractionDigits: 3 } as const)
  return new Intl.NumberFormat(undefined, opts).format(n)
}

// Convert arbitrary JSON-ish values into table cell strings.
// Returning '' means "empty" (the view renders this as a dash).
function toDisplayString(v: unknown): string {
  if (v === null || v === undefined) return ''
  if (typeof v === 'number') return Number.isFinite(v) ? formatNumber(v) : ''
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  return String(v)
}

// Build a stable table model from API rows:
// - Decide which stat keys become columns (based on the current page)
// - Ensure canonical fields are always present and override any conflicting stats keys
// - Produce string values so the view doesn’t need to know about types/formatting
export function buildPlayersTableModel(players: PlayerRow[] | null): PlayersTableModel {
  // Always show these columns, even if players is null (loading) or empty.
  const fallbackKeys = ['Player name', 'position', 'Hits', 'home run']

  if (!players || players.length === 0) {
    return {
      // Provide columns so the skeleton table has a stable shape.
      columns: fallbackKeys.map((k) => ({ key: k, label: k, isNumeric: k === 'Hits' || k === 'home run' })),
      rows: [],
    }
  }

  // Dataset keys are stable in this challenge, so we can derive the stat columns once from
  // the first row and keep them consistent across pages.
  const statKeys = Object.keys(players[0]?.stats ?? {})
    .filter((k) => k !== 'description')
    .sort((a, b) => a.localeCompare(b))

  // Put canonical fields first, then the remaining stats keys.
  const orderedKeys = [
    'Player name',
    'position',
    'Hits',
    'home run',
    ...statKeys.filter((k) => !new Set(['Player name', 'position', 'Hits', 'home run']).has(k)),
  ]

  // Compute numeric-ness once per column to drive alignment and rendering.
  const columns: PlayersTableColumn[] = orderedKeys.map((k) => {
    const isNumeric =
      k === 'Hits' ||
      k === 'home run' ||
      players.some((p) => typeof p.stats?.[k] === 'number')
    return { key: k, label: k, isNumeric }
  })

  // Convert each PlayerRow into:
  // - a display map (string values)
  // - a values[] array aligned to `orderedKeys`
  const rows = players.map((p) => {
    // Start with raw stats, then override canonical fields so they always match the top-level columns.
    const display: Record<string, string> = {
      ...(p.stats ? Object.fromEntries(Object.entries(p.stats).map(([k, v]) => [k, toDisplayString(v)])) : {}),
      'Player name': p.playerName,
      position: p.position ?? '',
      Hits: p.hits === null ? '' : formatNumber(p.hits),
      'home run': p.homeRun === null ? '' : formatNumber(p.homeRun),
    }

    return {
      id: p.id,
      // Keep values aligned by index with `columns` (same order as orderedKeys).
      values: orderedKeys.map((k) => display[k] ?? ''),
    }
  })

  return { columns, rows }
}

