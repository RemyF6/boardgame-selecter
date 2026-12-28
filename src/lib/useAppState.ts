import { useCallback, useRef, useState } from 'react'
import type { AppState } from '../types'
import type { StateUpdater } from './stateUpdates'
import {
  decodeState,
  emptyState,
  loadAppState,
  saveCachedState,
  saveImportBackup,
  type StateLoadResult,
} from './storage'

export function useAppState() {
  const [initialLoad] = useState<StateLoadResult>(loadAppState)
  const [state, setState] = useState<AppState>(() =>
    initialLoad.status === 'valid' ? initialLoad.state : emptyState(),
  )
  const [error, setError] = useState<string | null>(
    initialLoad.status === 'invalid'
      ? `Les données locales sont illisibles (${initialLoad.error}). Utilisez l'import JSON pour restaurer une sauvegarde.`
      : null,
  )
  const stateRef = useRef(state)

  const commit = useCallback((next: AppState): boolean => {
    const decoded = decodeState(next)
    if (!decoded.success) {
      setError(`La modification a été refusée : ${decoded.error}`)
      return false
    }

    try {
      saveCachedState(decoded.state)
    } catch {
      setError('La modification n’a pas pu être enregistrée : le stockage local est inaccessible.')
      return false
    }

    stateRef.current = decoded.state
    setState(decoded.state)
    setError(null)
    return true
  }, [])

  const updateState = useCallback(
    (updater: StateUpdater): Promise<boolean> => {
      try {
        const next = updater(stateRef.current)
        if (next === stateRef.current) return Promise.resolve(true)
        return Promise.resolve(commit(next))
      } catch (reason) {
        const message = reason instanceof Error ? reason.message : 'erreur inconnue'
        setError(`La modification n’a pas pu être enregistrée (${message}).`)
        return Promise.resolve(false)
      }
    },
    [commit],
  )

  const replaceState = useCallback(
    async (nextState: AppState): Promise<boolean> => {
      try {
        saveImportBackup(stateRef.current)
      } catch {
        setError('Import annulé : la copie de secours locale n’a pas pu être créée.')
        return false
      }
      return commit(nextState)
    },
    [commit],
  )

  return { state, error, updateState, replaceState }
}
