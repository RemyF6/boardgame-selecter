import { useMemo } from 'react'
import type { Game } from '../data/games'
import type { AppState } from '../types'
import {
  computeGameStats,
  countPlaysByPlayer,
  favoriteGameOf,
  playerNames,
  sortPlaysDesc,
} from '../lib/stats'
import { formatDate, relativeDay } from '../lib/format'

interface Props {
  games: Game[]
  state: AppState
  onDeletePlay: (playId: string) => void
  onExport: () => void
  onImport: (file: File) => void
}

export function StatsView({ games, state, onDeletePlay, onExport, onImport }: Props) {
  const gameStats = useMemo(() => computeGameStats(state.plays, games), [state.plays, games])
  const gameById = useMemo(() => new Map(games.map((g) => [g.id, g])), [games])
  const playsByPlayer = useMemo(() => countPlaysByPlayer(state.plays), [state.plays])

  const playedGames = games.filter((g) => gameStats.get(g.id)!.count > 0)
  const neverPlayed = games.filter((g) => gameStats.get(g.id)!.count === 0)
  const ranking = [...playedGames].sort((a, b) => gameStats.get(b.id)!.count - gameStats.get(a.id)!.count)
  const maxCount = ranking.length > 0 ? gameStats.get(ranking[0].id)!.count : 1
  const recentPlays = sortPlaysDesc(state.plays).slice(0, 20)

  const playersRanked = [...state.players].sort((a, b) => (playsByPlayer.get(b.id) ?? 0) - (playsByPlayer.get(a.id) ?? 0))

  return (
    <div className="flex flex-col gap-6">
      {/* Résumé */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard label="Parties jouées" value={state.plays.length} icon="🎲" />
        <SummaryCard label="Jeux différents joués" value={`${playedGames.length}/${games.length}`} icon="🎯" />
        <SummaryCard label="Jamais joués" value={neverPlayed.length} icon="😴" highlight={neverPlayed.length > 0} />
        <SummaryCard label="Joueurs enregistrés" value={state.players.length} icon="👥" />
      </div>

      {/* Classement des jeux */}
      <section className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700/60">
        <h2 className="mb-3 text-base font-bold text-slate-100">🏆 Quels jeux avez-vous le plus joués ?</h2>
        {ranking.length === 0 ? (
          <p className="text-sm text-slate-400">Aucune partie enregistrée pour l'instant. Enregistrez votre première partie depuis l'onglet « Jeux » !</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {ranking.map((g, i) => {
              const count = gameStats.get(g.id)!.count
              return (
                <li key={g.id} className="flex items-center gap-3">
                  <span className="w-6 text-center text-sm font-bold text-slate-500">{i + 1}</span>
                  <img src={g.image} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-600" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-200">{g.name}</p>
                      <p className="shrink-0 text-xs text-slate-400">
                        {count} partie{count > 1 ? 's' : ''} · {relativeDay(gameStats.get(g.id)!.lastPlayed!)}
                      </p>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full rounded-full bg-amber-400" style={{ width: `${(count / maxCount) * 100}%` }} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Par joueur */}
      <section className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700/60">
        <h2 className="mb-3 text-base font-bold text-slate-100">👥 Avec qui avez-vous joué ?</h2>
        {playersRanked.length === 0 ? (
          <p className="text-sm text-slate-400">Ajoutez des joueurs dans l'onglet « Joueurs » pour voir avec qui vous jouez le plus.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {playersRanked.map((p) => {
              const count = playsByPlayer.get(p.id) ?? 0
              const fav = favoriteGameOf(p.id, state.plays, games)
              return (
                <li key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-900/60 p-3 ring-1 ring-slate-700/50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-lg font-bold text-amber-300">
                    {p.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-200">{p.name}</p>
                    <p className="text-xs text-slate-400">
                      {count} partie{count > 1 ? 's' : ''}
                      {fav && count > 0 ? ` · préfère ${fav.name}` : ''}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Jamais joués */}
      {neverPlayed.length > 0 && (
        <section className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700/60">
          <h2 className="mb-3 text-base font-bold text-slate-100">😴 Les oubliés ({neverPlayed.length})</h2>
          <div className="flex flex-wrap gap-2">
            {neverPlayed.map((g) => (
              <span key={g.id} className="rounded-full bg-slate-900 px-3 py-1.5 text-xs text-slate-300 ring-1 ring-slate-600">
                {g.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Dernières parties */}
      <section className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700/60">
        <h2 className="mb-3 text-base font-bold text-slate-100">🕘 Dernières parties</h2>
        {recentPlays.length === 0 ? (
          <p className="text-sm text-slate-400">Pas encore de partie enregistrée.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {recentPlays.map((p) => {
              const game = gameById.get(p.gameId)
              return (
                <li key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-900/60 p-2.5 ring-1 ring-slate-700/50">
                  {game && <img src={game.image} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-600" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-200">{game?.name ?? p.gameId}</p>
                    <p className="truncate text-xs text-slate-400">
                      {formatDate(p.date)} · {relativeDay(p.date)}
                      {playerNames(state, p) ? ` · avec ${playerNames(state, p)}` : ' · en solo'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm(`Supprimer la partie de « ${game?.name ?? p.gameId} » du ${formatDate(p.date)} ?`)) onDeletePlay(p.id)
                    }}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                    aria-label="Supprimer cette partie"
                    title="Supprimer"
                  >
                    🗑️
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Sauvegarde */}
      <section className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700/60">
        <h2 className="mb-1 text-base font-bold text-slate-100">💾 Sauvegarde</h2>
        <p className="mb-3 text-xs text-slate-400">
          Vos données sont synchronisées dans la ludothèque commune. Sans compte, toute personne ayant l’adresse de l’application peut les modifier. Pensez à exporter régulièrement une copie de secours.
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={onExport} className="rounded-xl bg-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-600">
            ⬇️ Exporter (JSON)
          </button>
          <label className="cursor-pointer rounded-xl bg-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-600">
            ⬆️ Importer (JSON)
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onImport(file)
                e.target.value = ''
              }}
            />
          </label>
        </div>
      </section>
    </div>
  )
}

function SummaryCard({ label, value, icon, highlight }: { label: string; value: number | string; icon: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ring-1 ${highlight ? 'bg-emerald-400/10 ring-emerald-400/40' : 'bg-slate-800/80 ring-slate-700/60'}`}>
      <p className="text-2xl">{icon}</p>
      <p className="mt-1 text-2xl font-bold text-slate-100">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  )
}
