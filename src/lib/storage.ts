import type { AppState, Player, Play } from '../types'

const LEGACY_STORAGE_KEY = 'boardgame-selecter:v1'
const CACHE_STORAGE_KEY = 'boardgame-selecter:shared-cache:v1'
const IMPORT_BACKUP_STORAGE_KEY = 'boardgame-selecter:pre-import-backup:v1'

export type StateLoadResult = {
  status: 'missing' | 'valid' | 'invalid'
  state: AppState
  error?: string
}

export type StateDecodeResult = { success: true; state: AppState } | { success: false; error: string }

export function emptyState(): AppState {
  return { players: [], plays: [] }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1) return false

  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  const daysInMonth = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day <= daysInMonth[month - 1]
}

function decodeError(error: string): StateDecodeResult {
  return { success: false, error }
}

export function decodeState(value: unknown): StateDecodeResult {
  if (!isRecord(value)) return decodeError('La sauvegarde doit être un objet JSON.')

  const allowedKeys = new Set(['players', 'plays', 'updatedAt', 'revision'])
  if (Object.keys(value).some((key) => !allowedKeys.has(key))) {
    return decodeError('La sauvegarde contient des champs inconnus.')
  }
  if (!Array.isArray(value.players) || !Array.isArray(value.plays)) {
    return decodeError('Les listes players et plays sont obligatoires.')
  }
  if ('revision' in value && (!Number.isInteger(value.revision) || (value.revision as number) < 1)) {
    return decodeError('La révision est invalide.')
  }

  const players: Player[] = []
  const playerIds = new Set<string>()

  for (const [index, entry] of value.players.entries()) {
    if (!isRecord(entry)) return decodeError(`Le joueur ${index + 1} est invalide.`)
    if (Object.keys(entry).some((key) => !['id', 'name'].includes(key))) {
      return decodeError(`Le joueur ${index + 1} contient des champs inconnus.`)
    }
    if (!isNonEmptyString(entry.id) || !isNonEmptyString(entry.name) || !entry.name.trim()) {
      return decodeError(`Le joueur ${index + 1} doit avoir un identifiant et un nom non vides.`)
    }
    if (playerIds.has(entry.id)) return decodeError(`L’identifiant de joueur ${entry.id} est dupliqué.`)

    playerIds.add(entry.id)
    players.push({ id: entry.id, name: entry.name })
  }

  const plays: Play[] = []
  const playIds = new Set<string>()

  for (const [index, entry] of value.plays.entries()) {
    if (!isRecord(entry)) return decodeError(`La partie ${index + 1} est invalide.`)
    if (Object.keys(entry).some((key) => !['id', 'gameId', 'date', 'playerIds'].includes(key))) {
      return decodeError(`La partie ${index + 1} contient des champs inconnus.`)
    }
    if (
      !isNonEmptyString(entry.id) ||
      !isNonEmptyString(entry.gameId) ||
      !isIsoDate(entry.date) ||
      !Array.isArray(entry.playerIds) ||
      !entry.playerIds.every(isNonEmptyString)
    ) {
      return decodeError(`La partie ${index + 1} a des champs invalides.`)
    }
    if (playIds.has(entry.id)) return decodeError(`L’identifiant de partie ${entry.id} est dupliqué.`)

    const entryPlayerIds = entry.playerIds as string[]
    if (new Set(entryPlayerIds).size !== entryPlayerIds.length) {
      return decodeError(`La partie ${entry.id} contient des joueurs dupliqués.`)
    }
    if (entryPlayerIds.some((playerId) => !playerIds.has(playerId))) {
      return decodeError(`La partie ${entry.id} référence un joueur absent.`)
    }

    playIds.add(entry.id)
    plays.push({ id: entry.id, gameId: entry.gameId, date: entry.date, playerIds: [...entryPlayerIds] })
  }

  return { success: true, state: { players, plays } }
}

function readState(key: string): StateLoadResult {
  let raw: string | null

  try {
    raw = localStorage.getItem(key)
  } catch {
    return { status: 'invalid', state: emptyState(), error: 'Le stockage local est inaccessible.' }
  }

  if (raw === null) return { status: 'missing', state: emptyState() }

  try {
    const decoded = decodeState(JSON.parse(raw))
    if (!decoded.success) return { status: 'invalid', state: emptyState(), error: decoded.error }
    return { status: 'valid', state: decoded.state }
  } catch {
    return { status: 'invalid', state: emptyState(), error: 'Le JSON local est illisible.' }
  }
}

export function loadLegacyState(): StateLoadResult {
  return readState(LEGACY_STORAGE_KEY)
}

export function loadCachedState(): StateLoadResult {
  return readState(CACHE_STORAGE_KEY)
}

export function loadAppState(): StateLoadResult {
  const cached = readState(CACHE_STORAGE_KEY)
  if (cached.status === 'valid') return cached

  const legacy = readState(LEGACY_STORAGE_KEY)
  if (legacy.status === 'valid') return legacy

  return cached.status === 'invalid' ? cached : legacy
}

export function saveCachedState(state: AppState): void {
  localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(state))
}

export function saveImportBackup(state: AppState): void {
  localStorage.setItem(IMPORT_BACKUP_STORAGE_KEY, JSON.stringify({ savedAt: new Date().toISOString(), state }))
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}
