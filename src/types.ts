export interface Player {
  id: string
  name: string
}

export interface Play {
  id: string
  gameId: string
  /** Date au format ISO « AAAA-MM-JJ ». */
  date: string
  playerIds: string[]
}

export interface AppState {
  players: Player[]
  plays: Play[]
}
