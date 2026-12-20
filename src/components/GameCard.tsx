import { useState } from 'react'
import type { Game } from '../data/games'
import type { GameStats } from '../lib/stats'
import { formatDate, relativeDay } from '../lib/format'

interface Props {
  game: Game
  stats: GameStats
  onRecord: (game: Game) => void
}

export function GameCard({ game, stats, onRecord }: Props) {
  const [imgError, setImgError] = useState(false)

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-slate-800/80 shadow-lg ring-1 ring-slate-700/60 transition hover:ring-amber-400/50">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
        {imgError ? (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm font-semibold text-slate-400">
            {game.name}
          </div>
        ) : (
          <img
            src={game.image}
            alt={game.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        )}
        {stats.count > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-900 shadow">
            {stats.count} partie{stats.count > 1 ? 's' : ''}
          </span>
        )}
        {stats.count === 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-emerald-400 px-2.5 py-1 text-xs font-bold text-slate-900 shadow">
            Jamais joué
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="text-sm font-bold leading-snug text-slate-100">{game.name}</h3>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
          <span title="Nombre de joueurs">
            👥 {game.minPlayers}–{game.maxPlayers}
          </span>
          <span title="Durée">⏱️ {game.durationMin} min</span>
          <span title="Âge minimum">🔞 {game.minAge}+</span>
        </div>

        <p className="text-xs text-slate-500">
          {stats.lastPlayed ? (
            <>
              Dernière partie : <span className="text-slate-300">{relativeDay(stats.lastPlayed)}</span>
              <span className="block text-slate-600">{formatDate(stats.lastPlayed)}</span>
            </>
          ) : (
            'À (re)découvrir !'
          )}
        </p>

        <button
          onClick={() => onRecord(game)}
          className="mt-auto rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-slate-900 transition hover:bg-amber-300 active:scale-[0.98]"
        >
          + Partie
        </button>
      </div>
    </article>
  )
}
