import type { Game } from '../data/games'
import type { AppState, Play } from '../types'

export interface GameStats {
  count: number
  lastPlayed: string | null
}

export function computeGameStats(plays: Play[], games: Game[]): Map<string, GameStats> {
  const map = new Map<string, GameStats>()
  for (const g of games) map.set(g.id, { count: 0, lastPlayed: null })
  for (const p of plays) {
    const s = map.get(p.gameId)
    if (!s) continue
    s.count += 1
    if (!s.lastPlayed || p.date > s.lastPlayed) s.lastPlayed = p.date
  }
  return map
}

export function countPlaysByPlayer(plays: Play[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const p of plays) {
    for (const id of p.playerIds) map.set(id, (map.get(id) ?? 0) + 1)
  }
  return map
}

/**
 * Jeu préféré d'un joueur (le plus joué en sa présence).
 * En cas d'égalité de compteur, le jeu le plus ancien dans le sheet l'emporte
 * (départage déterministe, cf. issue #6).
 */
export function favoriteGameOf(playerId: string, plays: Play[], games: Game[]): Game | null {
  const counts = new Map<string, number>()
  for (const p of plays) {
    if (p.playerIds.includes(playerId)) counts.set(p.gameId, (counts.get(p.gameId) ?? 0) + 1)
  }
  let best: Game | null = null
  let bestCount = 0
  for (const g of games) {
    const count = counts.get(g.id) ?? 0
    if (count > bestCount || (count === bestCount && count > 0 && g.sheetRank < best!.sheetRank)) {
      bestCount = count
      best = g
    }
  }
  return best
}

/**
 * Tri « priorité » : reproduit la logique du Google Sheet.
 * Les jeux jamais joués passent d'abord (dans l'ordre du sheet, le plus "ancien" en haut),
 * puis les jeux triés du moins récemment joué au plus récemment joué.
 */
export function comparePriority(a: Game, b: Game, stats: Map<string, GameStats>): number {
  const sa = stats.get(a.id)!
  const sb = stats.get(b.id)!
  if (sa.count === 0 && sb.count === 0) return a.sheetRank - b.sheetRank
  if (sa.count === 0) return -1
  if (sb.count === 0) return 1
  const la = sa.lastPlayed ?? ''
  const lb = sb.lastPlayed ?? ''
  if (la !== lb) return la < lb ? -1 : 1
  return a.sheetRank - b.sheetRank
}

export function sortPlaysDesc(plays: Play[]): Play[] {
  return [...plays].sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : a.date < b.date ? 1 : -1))
}

export function playerNames(state: AppState, play: Play): string {
  return play.playerIds
    .map((id) => state.players.find((p) => p.id === id)?.name)
    .filter((n): n is string => Boolean(n))
    .join(', ')
}
