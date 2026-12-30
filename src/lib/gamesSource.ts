import type { Game } from '../data/games'

// API publique en lecture seule du boardgame-project (même domaine alwaysdata,
// donc pas de contrainte CORS). Fallback : les données statiques locales.
export const BOARDGAME_API_URL = 'https://somy.alwaysdata.net/boardgame/api/games.php'
const BOARDGAME_IMAGES_BASE = 'https://somy.alwaysdata.net/boardgame'

/** Jeu tel que renvoyé par l'API, une fois les champs validés par {@link decodeApiGames}. */
export interface ApiGame {
  name: string
  slug: string
  minPlayers: number
  maxPlayers: number
  durationMin: number
  minAge: number
  image: string
  description: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isPositiveInt(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0
}

/**
 * Valide la réponse de l'API ({ games: [...] }) et l'indexe par slug.
 * Renvoie null si la payload est malformée : l'appelant retombe alors
 * silencieusement sur les données statiques locales.
 */
export function decodeApiGames(payload: unknown): Map<string, ApiGame> | null {
  if (!isRecord(payload) || !Array.isArray(payload.games)) return null

  const games = new Map<string, ApiGame>()
  for (const entry of payload.games) {
    if (!isRecord(entry)) return null
    if (
      !isNonEmptyString(entry.name) ||
      !isNonEmptyString(entry.slug) ||
      !isPositiveInt(entry.min) ||
      !isPositiveInt(entry.max) ||
      !isPositiveInt(entry.time) ||
      !isPositiveInt(entry.age) ||
      !isNonEmptyString(entry.image)
    ) {
      return null
    }
    if (games.has(entry.slug)) return null
    games.set(entry.slug, {
      name: entry.name,
      slug: entry.slug,
      minPlayers: entry.min,
      maxPlayers: entry.max,
      durationMin: entry.time,
      minAge: entry.age,
      image: entry.image,
      description: typeof entry.description === 'string' ? entry.description : '',
    })
  }
  return games.size > 0 ? games : null
}

function apiImageUrl(path: string): string {
  return `${BOARDGAME_IMAGES_BASE}/${path.replace(/^\//, '')}`
}

/**
 * Enrichit le catalogue statique avec les données de l'API :
 * nom, joueurs, durée, âge, image et description sont actualisés.
 * Les identifiants, l'ordre et le rang du sheet ne changent jamais,
 * donc les parties et stats du localStorage restent valides.
 * Un jeu absent de l'API garde ses données statiques.
 */
export function mergeGames(staticGames: Game[], apiGames: Map<string, ApiGame>): Game[] {
  return staticGames.map((game) => {
    const api = apiGames.get(game.id)
    if (!api) return game
    return {
      ...game,
      name: api.name,
      minPlayers: api.minPlayers,
      maxPlayers: api.maxPlayers,
      durationMin: api.durationMin,
      minAge: api.minAge,
      image: apiImageUrl(api.image),
      description: api.description,
    }
  })
}
