import { useMemo, useState } from 'react'
import type { Game } from '../data/games'
import type { GameStats } from '../lib/stats'
import { comparePriority } from '../lib/stats'
import { GameCard } from './GameCard'

type SortKey = 'priority' | 'plays' | 'recent' | 'name'

interface Props {
  games: Game[]
  stats: Map<string, GameStats>
  onRecord: (game: Game) => void
}

export function GamesView({ games, stats, onRecord }: Props) {
  const [search, setSearch] = useState('')
  const [nbPlayers, setNbPlayers] = useState('')
  const [maxDuration, setMaxDuration] = useState('')
  const [sort, setSort] = useState<SortKey>('priority')
  const [spotlight, setSpotlight] = useState<Game | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const n = nbPlayers === '' ? null : Number(nbPlayers)
    const dur = maxDuration === '' ? null : Number(maxDuration)

    const list = games.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q)) return false
      if (n !== null && (n < g.minPlayers || n > g.maxPlayers)) return false
      if (dur !== null && g.durationMin > dur) return false
      return true
    })

    switch (sort) {
      case 'priority':
        return list.sort((a, b) => comparePriority(a, b, stats))
      case 'plays':
        return list.sort((a, b) => stats.get(b.id)!.count - stats.get(a.id)!.count || a.name.localeCompare(b.name))
      case 'recent':
        return list.sort((a, b) => {
          const la = stats.get(a.id)!.lastPlayed ?? ''
          const lb = stats.get(b.id)!.lastPlayed ?? ''
          return la === lb ? a.sheetRank - b.sheetRank : la < lb ? 1 : -1
        })
      case 'name':
        return list.sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    }
  }, [games, search, nbPlayers, maxDuration, sort, stats])

  const surprise = () => {
    // Tirée au sort parmi les 8 jeux les plus "prioritaires" des résultats filtrés.
    const pool = filtered.slice(0, 8)
    if (pool.length === 0) return
    setSpotlight(pool[Math.floor(Math.random() * pool.length)])
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filtres */}
      <div className="flex flex-col gap-2 rounded-2xl bg-slate-800/80 p-3 ring-1 ring-slate-700/60 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Rechercher un jeu…"
          className="min-w-0 flex-1 rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
        />
        <input
          type="number"
          min={1}
          max={12}
          value={nbPlayers}
          onChange={(e) => setNbPlayers(e.target.value)}
          placeholder="👥 Nb joueurs"
          title="Filtrer par nombre de joueurs disponibles"
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none sm:w-32"
        />
        <select
          value={maxDuration}
          onChange={(e) => setMaxDuration(e.target.value)}
          title="Durée maximum"
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-amber-400 focus:outline-none sm:w-auto"
        >
          <option value="">⏱️ Durée : aucune limite</option>
          <option value="15">⏱️ 15 min max</option>
          <option value="30">⏱️ 30 min max</option>
          <option value="45">⏱️ 45 min max</option>
          <option value="60">⏱️ 1 h max</option>
          <option value="90">⏱️ 1 h 30 max</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          title="Trier"
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-amber-400 focus:outline-none sm:w-auto"
        >
          <option value="priority">🎯 À jouer en priorité</option>
          <option value="plays">🏆 Plus joués</option>
          <option value="recent">🕘 Récemment joués</option>
          <option value="name">🔤 Nom (A–Z)</option>
        </select>
        <button
          onClick={surprise}
          className="w-full rounded-xl bg-emerald-400 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-emerald-300 active:scale-[0.98] sm:w-auto"
        >
          🎲 Surprise !
        </button>
      </div>

      {/* Jeu tiré au sort */}
      {spotlight && (
        <div className="flex items-center gap-4 rounded-2xl bg-emerald-400/10 p-4 ring-1 ring-emerald-400/40">
          <img src={spotlight.image} alt="" className="h-20 w-20 rounded-xl object-cover ring-1 ring-emerald-400/40" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">Et si vous jouiez à…</p>
            <p className="truncate text-lg font-bold text-slate-100">{spotlight.name}</p>
            <p className="text-xs text-slate-400">
              👥 {spotlight.minPlayers}–{spotlight.maxPlayers} · ⏱️ {spotlight.durationMin} min · 🔞 {spotlight.minAge}+
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => onRecord(spotlight)}
              className="rounded-xl bg-emerald-400 px-3 py-2 text-sm font-bold text-slate-900 hover:bg-emerald-300"
            >
              + Partie
            </button>
            <button onClick={() => setSpotlight(null)} className="text-xs text-slate-400 hover:text-slate-200">
              Fermer
            </button>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-500">
        {filtered.length} jeu{filtered.length > 1 ? 'x' : ''} affiché{filtered.length > 1 ? 's' : ''} sur {games.length}
        {sort === 'priority' && ' — triés du plus "oublié" au plus récent, comme dans votre sheet.'}
      </p>

      {/* Grille de jeux */}
      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-slate-800/60 p-6 text-center text-sm text-slate-400 ring-1 ring-slate-700/60">
          Aucun jeu ne correspond à ces filtres.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((g) => (
            <GameCard key={g.id} game={g} stats={stats.get(g.id)!} onRecord={onRecord} />
          ))}
        </div>
      )}
    </div>
  )
}
