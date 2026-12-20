import type { AppState } from '../types'

const STORAGE_KEY = 'boardgame-selecter:v1'

const EMPTY: AppState = { players: [], plays: [] }

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      players: Array.isArray(parsed.players) ? parsed.players : [],
      plays: Array.isArray(parsed.plays) ? parsed.plays : [],
    }
  } catch {
    return EMPTY
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}
