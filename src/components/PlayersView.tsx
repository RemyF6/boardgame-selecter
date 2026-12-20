import { useState } from 'react'
import type { Player } from '../types'

interface Props {
  players: Player[]
  onAdd: (name: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
}

export function PlayersView({ players, onAdd, onRename, onDelete }: Props) {
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  const submit = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setName('')
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="rounded-2xl bg-slate-800/80 p-4 ring-1 ring-slate-700/60">
        <h2 className="mb-1 text-base font-bold text-slate-100">👥 Mes partenaires de jeu</h2>
        <p className="mb-3 text-xs text-slate-400">
          Enregistrez les personnes avec qui vous jouez pour retrouver facilement qui a joué à quoi.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Prénom du joueur…"
            className="min-w-0 flex-1 rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />
          <button onClick={submit} className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-slate-900 hover:bg-amber-300">
            Ajouter
          </button>
        </div>
      </div>

      {players.length === 0 ? (
        <p className="rounded-2xl bg-slate-800/60 p-6 text-center text-sm text-slate-400 ring-1 ring-slate-700/60">
          Aucun joueur pour l'instant. Ajoutez votre famille et vos amis ci-dessus !
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {players.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-slate-800/80 p-3 ring-1 ring-slate-700/60">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-lg font-bold text-amber-300">
                {p.name.charAt(0).toUpperCase()}
              </span>
              {editingId === p.id ? (
                <input
                  autoFocus
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={() => {
                    if (editingName.trim()) onRename(p.id, editingName.trim())
                    setEditingId(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur()
                    if (e.key === 'Escape') setEditingId(null)
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-amber-400 bg-slate-900 px-2 py-1 text-sm text-slate-100 focus:outline-none"
                />
              ) : (
                <button
                  onClick={() => {
                    setEditingId(p.id)
                    setEditingName(p.name)
                  }}
                  className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-slate-200 hover:text-amber-300"
                  title="Cliquer pour renommer"
                >
                  {p.name}
                </button>
              )}
              <button
                onClick={() => {
                  if (window.confirm(`Supprimer ${p.name} ? Ses parties seront conservées mais ne seront plus associées à ce joueur.`)) onDelete(p.id)
                }}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                aria-label={`Supprimer ${p.name}`}
                title="Supprimer"
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
