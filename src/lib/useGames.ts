import { useEffect, useState } from 'react'
import { GAMES, type Game } from '../data/games'
import { BOARDGAME_API_URL, decodeApiGames, mergeGames } from './gamesSource'

// Charge le catalogue enrichi depuis l'API du boardgame-project et retombe
// sur les données statiques (src/data/games.ts) si l'API ne répond pas :
// l'app reste fonctionnelle même base indisponible.
export function useGames(): Game[] {
  const [games, setGames] = useState<Game[]>(GAMES)

  useEffect(() => {
    const controller = new AbortController()
    fetch(BOARDGAME_API_URL, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((payload) => {
        const apiGames = decodeApiGames(payload)
        if (apiGames) setGames(mergeGames(GAMES, apiGames))
      })
      .catch(() => {}) // repli silencieux : données statiques déjà en place
    return () => controller.abort()
  }, [])

  return games
}
