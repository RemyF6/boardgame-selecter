import { useMemo, useState } from 'react'
import type { Game } from './data/games'
import type { Player } from './types'
import { decodeState, uid } from './lib/storage'
import { appendPlay } from './lib/stateUpdates'
import { useAppState } from './lib/useAppState'
import { useGames } from './lib/useGames'
import { computeGameStats } from './lib/stats'
import { GamesView } from './components/GamesView'
import { StatsView } from './components/StatsView'
import { PlayersView } from './components/PlayersView'
import { RecordPlayModal } from './components/RecordPlayModal'

type Tab = 'games' | 'stats' | 'players'

const TABS: Array<{ id: Tab; label: string; icon: string }> = [
  { id: 'games', label: 'Jeux', icon: '🎲' },
  { id: 'stats', label: 'Stats', icon: '📊' },
  { id: 'players', label: 'Joueurs', icon: '👥' },
]

export default function App() {
  const { state, error, updateState, replaceState } = useAppState()
  const games = useGames()
  const [tab, setTab] = useState<Tab>('games')
  const [recordingGame, setRecordingGame] = useState<Game | null>(null)

  const gameStats = useMemo(() => computeGameStats(state.plays, games), [state.plays, games])

  const deletePlay = (playId: string) => {
    void updateState((prev) => ({ ...prev, plays: prev.plays.filter((play) => play.id !== playId) }))
  }

  const recordPlay = (date: string, playerIds: string[], newPlayerNames: string[]): Promise<boolean> => {
    if (!recordingGame) return Promise.resolve(false)
    const game = recordingGame
    const candidates: Player[] = newPlayerNames.map((name) => ({ id: uid(), name }))
    const playId = uid()

    return updateState((prev) =>
      appendPlay(prev, { playId, gameId: game.id, date, playerIds, candidates }),
    ).then((saved) => {
      if (saved) setRecordingGame(null)
      return saved
    })
  }

  const addPlayer = (name: string) => {
    const player = { id: uid(), name }
    void updateState((prev) =>
      prev.players.some((existing) => existing.name.toLowerCase() === name.toLowerCase())
        ? prev
        : { ...prev, players: [...prev.players, player] },
    )
  }

  const renamePlayer = (id: string, name: string) => {
    void updateState((prev) => ({
      ...prev,
      players: prev.players.map((player) => (player.id === id ? { ...player, name } : player)),
    }))
  }

  const deletePlayer = (id: string) => {
    void updateState((prev) => ({
      players: prev.players.filter((player) => player.id !== id),
      plays: prev.plays.map((play) => ({ ...play, playerIds: play.playerIds.filter((playerId) => playerId !== id) })),
    }))
  }

  const exportState = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ludotheque-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importState = async (file: File) => {
    try {
      const text = await file.text()
      const decoded = decodeState(JSON.parse(text))
      if (!decoded.success) throw new Error(decoded.error)
      const nextState = decoded.state

      if (!window.confirm(`Importer ${nextState.plays.length} partie(s) et ${nextState.players.length} joueur(s) ? Les données actuelles de ce navigateur seront remplacées.`)) return
      await replaceState(nextState)
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'JSON illisible.'
      window.alert(`Import annulé : ${message}`)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <span className="text-2xl">🎲</span>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold leading-tight">La Ludothèque</h1>
            <p className="truncate text-xs text-slate-400">Jouez à tous vos jeux, sans les oublier</p>
          </div>
          <nav className="ml-auto flex gap-1 rounded-xl bg-slate-800/80 p-1 ring-1 ring-slate-700/60">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  tab === t.id ? 'bg-amber-400 text-slate-900' : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <span className="sm:hidden">{t.icon}</span>
                <span className="hidden sm:inline">
                  {t.icon} {t.label}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {error && (
        <div
          className="border-b border-red-900 bg-red-950/60 px-4 py-2 text-center text-xs text-red-200"
          role="alert"
        >
          {error}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-4 pb-16">
        {tab === 'games' && <GamesView games={games} stats={gameStats} onRecord={setRecordingGame} />}
        {tab === 'stats' && (
          <StatsView games={games} state={state} onDeletePlay={deletePlay} onExport={exportState} onImport={importState} />
        )}
        {tab === 'players' && (
          <PlayersView players={state.players} onAdd={addPlayer} onRename={renamePlayer} onDelete={deletePlayer} />
        )}
      </main>

      {recordingGame && (
        <RecordPlayModal
          game={recordingGame}
          players={state.players}
          error={error}
          onClose={() => setRecordingGame(null)}
          onSave={recordPlay}
        />
      )}
    </div>
  )
}
