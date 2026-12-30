export interface Game {
  id: string
  name: string
  minPlayers: number
  maxPlayers: number
  durationMin: number
  minAge: number
  image: string
  /** Description du jeu, alimentée par l'API du boardgame-project (vide si indisponible). */
  description: string
  /** Position dans le Google Sheet d'origine (1 = tout en haut = joué depuis le plus longtemps). */
  sheetRank: number
}

// Données reprises du Google Sheet « Jeux / Min / Max / Temps / Âge ».
// L'ordre correspond à celui du sheet : en haut = cela fait le plus longtemps
// qu'on n'y a pas joué, en bas = joué récemment.
const RAW: Array<[string, number, number, number, number, string]> = [
  ['Mr Jack', 2, 2, 30, 9, 'mr-jack'],
  ['Chronicles of Crime - 1400', 1, 4, 90, 14, 'chronicles-of-crime-1400'],
  ['Pandemic Wow', 1, 5, 60, 14, 'pandemic-wow'],
  ["It's a Wonderful World", 1, 5, 60, 14, 'it-s-a-wonderful-world'],
  ['Small World Of Warcraft', 2, 5, 60, 8, 'small-world-of-warcraft'],
  ['Mot Malin', 2, 6, 10, 7, 'mot-malin'],
  ['Unlock', 2, 6, 60, 10, 'unlock'],
  ['Maudit Mot Dit', 3, 6, 30, 12, 'maudit-mot-dit'],
  ['7 Wonders', 3, 7, 30, 10, '7-wonders'],
  ['Picto Rush', 3, 8, 30, 10, 'picto-rush'],
  ['Flip 7', 3, 8, 20, 8, 'flip-7'],
  ['Kosmopoli:t', 4, 8, 10, 10, 'kosmopoli-t'],
  ['Yogi', 3, 10, 15, 8, 'yogi'],
  ["Time's Up! Party", 4, 12, 45, 12, 'time-s-up-party'],
  ['7 Wonders Duel', 2, 2, 30, 10, '7-wonders-duel'],
  ['Insider', 4, 8, 30, 9, 'insider'],
  ['Code names', 4, 8, 15, 10, 'code-names'],
  ['Schotten Totten', 2, 2, 20, 8, 'schotten-totten'],
  ['Citadelles', 2, 7, 45, 10, 'citadelles'],
  ['Las Vegas', 2, 5, 25, 8, 'las-vegas'],
  ['Dobble', 2, 4, 15, 3, 'dobble'],
  ['Tiny Epic Dungeons', 1, 4, 60, 14, 'tiny-epic-dungeons'],
  ['Pierre, Papier, Magicien', 3, 6, 30, 14, 'pierre-papier-magicien'],
  ['Fantasy', 2, 4, 15, 8, 'fantasy'],
  ['Fanatasy II', 2, 4, 25, 8, 'fanatasy-ii'],
  ['Rami', 2, 5, 45, 8, 'rami'],
  ['Tarot', 3, 5, 60, 8, 'tarot'],
  ['Poker', 2, 10, 60, 8, 'poker'],
  ['Splendor', 2, 4, 30, 10, 'splendor'],
  ['Dominion', 2, 4, 30, 14, 'dominion'],
  ['Akropolis', 2, 4, 30, 8, 'akropolis'],
  ['Destin de voleur', 1, 4, 60, 12, 'destin-de-voleur'],
  ['Take Time', 2, 4, 30, 10, 'take-time'],
  ['Faraway', 2, 6, 25, 10, 'faraway'],
  ['Odysseus', 1, 5, 25, 8, 'odysseus'],
  ['Skull', 3, 6, 30, 10, 'skull'],
  ['Zenith', 2, 4, 30, 10, 'zenith'],
  ['Uno', 2, 10, 15, 7, 'uno'],
  ['Catan Duel', 2, 2, 60, 10, 'catan-duel'],
  ['Les Aventuriers du Rail', 2, 5, 60, 8, 'les-aventuriers-du-rail'],
  ['El Dorado', 2, 4, 60, 10, 'el-dorado'],
  ['Skyjo', 2, 8, 30, 8, 'skyjo'],
  ['Catan', 3, 4, 60, 8, 'catan'],
  ['Seasons', 2, 4, 60, 14, 'seasons'],
  ['Harmonie', 1, 4, 30, 10, 'harmonie'],
  ['Azul', 2, 4, 45, 8, 'azul'],
  ['Attack on Titan', 2, 5, 30, 14, 'attack-on-titan'],
  ['Time Bomb', 4, 8, 15, 8, 'time-bomb'],
  ['Skull King', 2, 8, 30, 8, 'skull-king'],
  ['Living Forest', 2, 4, 40, 10, 'living-forest'],
  ['Château Combo', 2, 5, 25, 10, 'chateau-combo'],
  ['Tales of Glory', 2, 5, 45, 10, 'tales-of-glory'],
  ['After Us', 1, 6, 45, 14, 'after-us'],
  ['Codex Naturalis', 2, 4, 25, 7, 'codex-naturalis'],
  ['The Key', 1, 4, 20, 8, 'the-key'],
  ['Sea Salt Paper', 2, 4, 30, 8, 'sea-salt-paper'],
  ['Harmonie Crescendo', 1, 4, 30, 10, 'harmonie-crescendo'],
  ['Les Bâtisseurs - Moyen-Âge', 2, 4, 30, 10, 'les-batisseurs-moyen-age'],
  ['Heat', 1, 6, 45, 10, 'heat'],
  ['Chouineurs', 3, 5, 20, 8, 'chouineurs'],
]

export const GAMES: Game[] = RAW.map(([name, minPlayers, maxPlayers, durationMin, minAge, slug], i) => ({
  id: slug,
  name,
  minPlayers,
  maxPlayers,
  durationMin,
  minAge,
  image: `images/somy-${slug}.jpg`,
  description: '',
  sheetRank: i + 1,
}))

export const GAME_BY_ID = new Map(GAMES.map((g) => [g.id, g]))
