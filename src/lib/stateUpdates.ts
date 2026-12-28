import type { AppState, Player } from '../types'

export type StateUpdater = (current: AppState) => AppState

export type AppendPlayInput = {
  playId: string
  gameId: string
  date: string
  playerIds: string[]
  candidates: Player[]
}

export function appendPlay(current: AppState, input: AppendPlayInput): AppState {
  if (current.plays.some((play) => play.id === input.playId)) return current

  const selectedPlayerIds = [...new Set(input.playerIds)]
  if (selectedPlayerIds.some((id) => !current.players.some((player) => player.id === id))) {
    throw Object.assign(new Error('Un joueur sélectionné a été supprimé.'), { code: 'concurrent-modification' })
  }

  const playersByName = new Map(current.players.map((player) => [player.name.toLowerCase(), player]))
  const createdPlayers: Player[] = []
  const resolvedNewPlayerIds = input.candidates.map((candidate) => {
    const key = candidate.name.toLowerCase()
    const existing = playersByName.get(key)
    if (existing) return existing.id
    playersByName.set(key, candidate)
    createdPlayers.push(candidate)
    return candidate.id
  })
  const allPlayerIds = [...new Set([...selectedPlayerIds, ...resolvedNewPlayerIds])]

  return {
    players: [...current.players, ...createdPlayers],
    plays: [
      ...current.plays,
      { id: input.playId, gameId: input.gameId, date: input.date, playerIds: allPlayerIds },
    ],
  }
}
