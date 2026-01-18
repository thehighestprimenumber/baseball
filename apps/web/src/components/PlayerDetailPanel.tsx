import { useToast } from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import type { PlayerDetailResponse } from '@netgym/shared'
import {
  clearUserDescription,
  getPlayer,
  resetUserStats,
  setUserDescription,
  updatePlayer,
} from '../api/players'
import { parseScalar } from '../utils/parseScalar'
import { PlayerDrawer, type PlayerFieldRow } from './PlayerDrawer'

export function PlayerDetailPanel(props: {
  selectedId: string | null
  isOpen: boolean
  onClose: () => void
  onDidMutate: () => void
}) {
  const { selectedId, isOpen, onClose, onDidMutate } = props
  const toast = useToast()

  const [detail, setDetail] = useState<PlayerDetailResponse | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)

  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draftRows, setDraftRows] = useState<PlayerFieldRow[] | null>(null)
  const [draftUserDescription, setDraftUserDescription] = useState('')

  async function loadDetail(id: string) {
    setDetailError(null)
    setDetail(null)
    try {
      const d = await getPlayer(id)
      setDetail(d)
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : 'Failed to load player')
    }
  }

  useEffect(() => {
    if (!isOpen || !selectedId) return
    void loadDetail(selectedId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, selectedId])

  function buildViewRows(d: PlayerDetailResponse): PlayerFieldRow[] {
    const map = new Map<string, PlayerFieldRow>()

    for (const [k, v] of Object.entries(d.stats ?? {})) {
      map.set(k, { key: k, label: k, value: v === null || v === undefined ? '' : String(v) })
    }

    // Canonical fields: always include & keep consistent with the top-level fields.
    map.set('Player name', { key: 'Player name', label: 'Player name', value: d.playerName ?? '' })
    map.set('position', { key: 'position', label: 'position', value: d.position ?? '' })
    map.set('Hits', { key: 'Hits', label: 'Hits', value: d.hits === null ? '' : String(d.hits) })
    map.set('home run', { key: 'home run', label: 'home run', value: d.homeRun === null ? '' : String(d.homeRun) })

    // Prefer showing key headline stats at the top.
    const pinnedOrder = ['Hits', 'home run', 'Player name', 'position']
    const pinned = pinnedOrder.map((k) => map.get(k)).filter((v): v is PlayerFieldRow => Boolean(v))

    const pinnedSet = new Set(pinned.map((r) => r.key))
    const rest = Array.from(map.values())
      .filter((r) => !pinnedSet.has(r.key))
      .sort((a, b) => a.label.localeCompare(b.label))

    return [...pinned, ...rest]
  }

  const viewRows = detail ? buildViewRows(detail) : null

  useEffect(() => {
    // When the selected player changes, exit edit mode and reset draft.
    setIsEditing(false)
    setDraftRows(null)
    setDraftUserDescription(detail?.descriptions.user.text ?? '')
  }, [detail?.id])

  function updateDraftRow(key: string, nextValue: string) {
    if (!draftRows) return
    setDraftRows(draftRows.map((r) => (r.key === key ? { ...r, value: nextValue } : r)))
  }

  async function onSave() {
    if (!detail || !draftRows) return
    setIsSaving(true)
    try {
      const nextStats: Record<string, unknown> = {}

      for (const r of draftRows) {
        nextStats[r.key] = parseScalar(r.value)
      }

      const playerNameRaw = String(nextStats['Player name'] ?? '').trim()
      if (!playerNameRaw) {
        toast({ title: 'Player name is required', status: 'error', duration: 2500 })
        return
      }

      const positionVal = typeof nextStats['position'] === 'string' ? nextStats['position'].trim() : ''
      const position = positionVal ? positionVal : null

      const hits = typeof nextStats['Hits'] === 'number' ? (Number.isFinite(nextStats['Hits']) ? Math.trunc(nextStats['Hits']) : null) : null
      const homeRun =
        typeof nextStats['home run'] === 'number' ? (Number.isFinite(nextStats['home run']) ? Math.trunc(nextStats['home run']) : null) : null

      await updatePlayer(detail.id, {
        playerName: playerNameRaw,
        position,
        hits,
        homeRun,
        stats: nextStats,
      })

      const desc = draftUserDescription.trim()
      if (desc) await setUserDescription(detail.id, desc)
      else await clearUserDescription(detail.id)

      toast({ title: 'Saved', status: 'success', duration: 2000 })
      onDidMutate()
      await loadDetail(detail.id)

      setIsEditing(false)
      setDraftRows(null)
    } finally {
      setIsSaving(false)
    }
  }

  async function onReset() {
    if (!detail) return
    setIsSaving(true)
    try {
      await resetUserStats(detail.id)
      toast({ title: 'Reset complete', status: 'success', duration: 2000 })
      onDidMutate()
      await loadDetail(detail.id)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <PlayerDrawer
        isOpen={isOpen}
        onClose={onClose}
        title={detail?.playerName ?? 'Player'}
        userDescription={isEditing ? draftUserDescription : detail?.descriptions.user.text ?? ''}
        onChangeUserDescription={(v) => setDraftUserDescription(v)}
        llmDescription={detail?.descriptions.llm.text ?? null}
        error={detailError}
        selectedId={selectedId}
        onRetry={() => selectedId && void loadDetail(selectedId)}
        rows={isEditing ? draftRows : viewRows}
        isEditing={isEditing}
        onStartEdit={() => {
          if (!detail) return
          setIsEditing(true)
          setDraftRows(buildViewRows(detail))
          setDraftUserDescription(detail.descriptions.user.text ?? '')
        }}
        onCancelEdit={() => {
          setIsEditing(false)
          setDraftRows(null)
          setDraftUserDescription(detail?.descriptions.user.text ?? '')
        }}
        onChangeRow={(key, nextValue) => updateDraftRow(key, nextValue)}
        onReset={() => void onReset()}
        onSave={() => void onSave()}
        isSaving={isSaving}
      />
    </>
  )
}

