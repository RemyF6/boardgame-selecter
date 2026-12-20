import { useEffect, useMemo, useState } from 'react'
import { GAMES, type Game } from './data/games'
import type { AppState } from './types'
import { loadState, saveState, uid } from './lib/storage'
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
  const [state, setState] = useState<AppState>(loadState)
  const [tab, setTab] = useState<Tab>('games')
  const [recordingGame, setRecordingGame] = useState<Game | null>(null)

  useEffect(() => saveState(state), [state])

  const gameStats = useMemo(() => computeGameStats(state.plays), [state.plays])

  const recordPlay = (date: string, playerIds: string[], newPlayerNames: string[]) => {
    if (!recordingGame) return
    setState((prev) => {
      const newPlayers = newPlayerNames.map((name) => ({ id: uid(), name }))
      const allPlayerIds = [...playerIds, ...newPlayers.map((p) => p.id)]
      return {
        players: [...prev.players, ...newPlayers],
        plays: [...prev.plays, { id: uid(), gameId: recordingGame.id, date, playerIds: allPlayerIds }],
      }
    })
    setRecordingGame(null)
  }

  const deletePlay = (playId: string) => {
    setState((prev) => ({ ...prev, plays: prev.plays.filter((p) => p.id !== playId) }))
  }

  const addPlayer = (name: string) => {
    setState((prev) =>
      prev.players.some((p) => p.name.toLowerCase() === name.toLowerCase())
        ? prev
        : { ...prev, players: [...prev.players, { id: uid(), name }] },
    )
  }

  const renamePlayer = (id: string, name: string) => {
    setState((prev) => ({ ...prev, players: prev.players.map((p) => (p.id === id ? { ...p, name } : p)) }))
  }

  const deletePlayer = (id: string) => {
    setState((prev) => ({
      players: prev.players.filter((p) => p.id !== id),
      plays: prev.plays.map((play) => ({ ...play, playerIds: play.playerIds.filter((pid) => pid !== id) })),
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

  const importState = (file: File) => {
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text) as Partial<AppState>
        if (!Array.isArray(parsed.players) || !Array.isArray(parsed.plays)) throw new Error('format')
        const validGameIds = new Set(GAMES.map((g) => g.id))
        const plays = parsed.plays.filter((p) => p && typeof p.gameId === 'string' && validGameIds.has(p.gameId) && typeof p.date === 'string')
        if (!window.confirm(`Importer ${plays.length} partie(s) et ${(parsed.players ?? []).length} joueur(s) ? Les données actuelles seront remplacées.`)) return
        setState({ players: parsed.players, plays })
      } catch {
        window.alert("Fichier invalide : ce n'est pas une sauvegarde de l'application.")
      }
    })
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

      <main className="mx-auto max-w-6xl px-4 py-4 pb-16">
        {tab === 'games' && <GamesView stats={gameStats} onRecord={setRecordingGame} />}
        {tab === 'stats' && (
          <StatsView state={state} onDeletePlay={deletePlay} onExport={exportState} onImport={importState} />
        )}
        {tab === 'players' && (
          <PlayersView players={state.players} onAdd={addPlayer} onRename={renamePlayer} onDelete={deletePlayer} />
        )}
      </main>

      {recordingGame && (
        <RecordPlayModal
          game={recordingGame}
          players={state.players}
          onClose={() => setRecordingGame(null)}
          onSave={recordPlay}
        />
      )}
    </div>
  )
}
