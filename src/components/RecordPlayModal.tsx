import { useRef, useState } from 'react'
import type { Game } from '../data/games'
import type { Player } from '../types'
import { todayISO } from '../lib/format'

interface Props {
  game: Game
  players: Player[]
  error: string | null
  onClose: () => void
  onSave: (date: string, playerIds: string[], newPlayerNames: string[]) => Promise<boolean>
}

export function RecordPlayModal({ game, players, error, onClose, onSave }: Props) {
  const [date, setDate] = useState(todayISO())
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [newName, setNewName] = useState('')
  const [newPlayers, setNewPlayers] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const addNewPlayer = () => {
    const name = newName.trim()
    if (!name) return
    if (players.some((p) => p.name.toLowerCase() === name.toLowerCase()) || newPlayers.some((n) => n.toLowerCase() === name.toLowerCase())) {
      setNewName('')
      return
    }
    setNewPlayers((prev) => [...prev, name])
    setNewName('')
  }

  const close = () => {
    if (!submittingRef.current) onClose()
  }

  const submit = async () => {
    if (!date || submittingRef.current) return
    submittingRef.current = true
    setIsSubmitting(true)

    try {
      const saved = await onSave(date, [...selected], newPlayers)
      if (!saved) {
        submittingRef.current = false
        setIsSubmitting(false)
      }
    } catch {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={close}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-slate-800 p-5 shadow-2xl ring-1 ring-slate-600 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <img src={game.image} alt="" className="h-14 w-14 rounded-xl object-cover ring-1 ring-slate-600" />
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-slate-100">{game.name}</h2>
            <p className="truncate text-xs text-slate-400">
              👥 {game.minPlayers}–{game.maxPlayers} · ⏱️ {game.durationMin} min
            </p>
          </div>
          <button
            onClick={close}
            disabled={isSubmitting}
            className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-slate-200 disabled:opacity-40"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <label className="mb-1 block text-sm font-semibold text-slate-300" htmlFor="play-date">
          Date de la partie
        </label>
        <input
          id="play-date"
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          className="mb-4 w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100 focus:border-amber-400 focus:outline-none"
        />

        <p className="mb-2 text-sm font-semibold text-slate-300">Avec qui ?</p>
        {players.length === 0 && newPlayers.length === 0 && (
          <p className="mb-2 text-xs text-slate-500">Aucun joueur enregistré pour l'instant — ajoutez-en ci-dessous.</p>
        )}
        <div className="mb-3 flex flex-wrap gap-2">
          {players.map((p) => (
            <button
              key={p.id}
              onClick={() => toggle(p.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition ${
                selected.has(p.id)
                  ? 'bg-amber-400 text-slate-900 ring-amber-400'
                  : 'bg-slate-900 text-slate-300 ring-slate-600 hover:ring-slate-400'
              }`}
            >
              {p.name}
            </button>
          ))}
          {newPlayers.map((name) => (
            <span key={name} className="rounded-full bg-emerald-400/20 px-3 py-1.5 text-sm font-medium text-emerald-300 ring-1 ring-emerald-400/50">
              {name} (nouveau)
            </span>
          ))}
        </div>

        <div className="mb-5 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addNewPlayer()}
            placeholder="Ajouter un joueur…"
            className="min-w-0 flex-1 rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />
          <button onClick={addNewPlayer} className="rounded-xl bg-slate-700 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-600">
            Ajouter
          </button>
        </div>

        {error && (
          <p className="mb-3 rounded-xl bg-red-950/50 p-3 text-sm text-red-200" role="alert">
            {error}
          </p>
        )}

        <button
          onClick={() => void submit()}
          disabled={!date || isSubmitting}
          aria-busy={isSubmitting}
          className="w-full rounded-xl bg-amber-400 px-4 py-3 text-base font-bold text-slate-900 transition hover:bg-amber-300 active:scale-[0.99] disabled:opacity-40"
        >
          {isSubmitting ? 'Enregistrement…' : 'Enregistrer la partie'}
        </button>
      </div>
    </div>
  )
}
