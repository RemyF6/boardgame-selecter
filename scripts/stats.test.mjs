import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/lib/stats.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const stats = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

// Jeux factices en ordre du sheet (sheetRank croissant).
const games = [
  { id: 'catan', name: 'Catan', sheetRank: 1 },
  { id: 'pandemic', name: 'Pandemic', sheetRank: 2 },
  { id: 'azul', name: 'Azul', sheetRank: 3 },
  { id: 'sushi', name: 'Sushi Go', sheetRank: 4 },
]

const plays = [
  { id: 'p1', gameId: 'catan', date: '2026-01-10', playerIds: ['alice', 'bob'] },
  { id: 'p2', gameId: 'catan', date: '2026-03-05', playerIds: ['alice'] },
  { id: 'p3', gameId: 'azul', date: '2026-02-20', playerIds: ['bob', 'carol'] },
  { id: 'p4', gameId: 'jeu-inconnu', date: '2026-04-01', playerIds: ['alice'] },
]

// --- computeGameStats -------------------------------------------------------
const gameStats = stats.computeGameStats(plays, games)
assert.equal(gameStats.get('catan').count, 2)
assert.equal(gameStats.get('catan').lastPlayed, '2026-03-05')
assert.equal(gameStats.get('sushi').count, 0)
assert.equal(gameStats.get('sushi').lastPlayed, null)
assert.ok(gameStats.has('pandemic'))
assert.ok(!gameStats.has('jeu-inconnu'))
console.log('OK : computeGameStats (compteur, dernière date, jamais joué, orphelin ignoré)')

// --- comparePriority --------------------------------------------------------
const catan = games[0]
const pandemic = games[1]
const azul = games[2]
const sushi = games[3]
// Jamais joués d'abord (ordre du sheet), puis du moins récemment au plus récemment joué.
const sorted = [...games].sort((a, b) => stats.comparePriority(a, b, gameStats))
assert.deepEqual(sorted.map((g) => g.id), ['pandemic', 'sushi', 'azul', 'catan'])
console.log('OK : comparePriority (jamais joués d\'abord, du moins récent au plus récent)')

// Égalité de lastPlayed → ordre du sheet.
const tieStats = stats.computeGameStats(
  [
    { id: 'x1', gameId: 'pandemic', date: '2026-01-01', playerIds: [] },
    { id: 'x2', gameId: 'azul', date: '2026-01-01', playerIds: [] },
  ],
  games,
)
assert.equal(stats.comparePriority(pandemic, azul, tieStats), -1)
assert.equal(stats.comparePriority(azul, pandemic, tieStats), 1)
console.log('OK : comparePriority (égalité de date → ordre du sheet)')

// --- countPlaysByPlayer -----------------------------------------------------
const byPlayer = stats.countPlaysByPlayer(plays)
assert.equal(byPlayer.get('alice'), 3)
assert.equal(byPlayer.get('bob'), 2)
assert.equal(byPlayer.get('carol'), 1)
assert.equal(byPlayer.get('dave') ?? 0, 0)
console.log('OK : countPlaysByPlayer (comptage multi-joueurs, joueur sans partie)')

// --- favoriteGameOf ---------------------------------------------------------
assert.equal(stats.favoriteGameOf('alice', plays, games).id, 'catan')
// Bob a une égalité catan/azul (1 partout) → catan, plus ancien dans le sheet.
assert.equal(stats.favoriteGameOf('bob', plays, games).id, 'catan')
assert.equal(stats.favoriteGameOf('dave', plays, games), null)
// Égalité de compteur : le jeu le plus ancien dans le sheet l'emporte (issue #6).
const tiePlays = [
  { id: 't1', gameId: 'azul', date: '2026-01-01', playerIds: ['alice'] },
  { id: 't2', gameId: 'catan', date: '2026-01-02', playerIds: ['alice'] },
]
assert.equal(stats.favoriteGameOf('alice', tiePlays, games).id, 'catan')
assert.equal(stats.favoriteGameOf('alice', tiePlays, [...games].reverse()).id, 'catan')
console.log('OK : favoriteGameOf (égalité → ordre du sheet, déterministe)')

// --- sortPlaysDesc ----------------------------------------------------------
const desc = stats.sortPlaysDesc(plays)
assert.deepEqual(
  desc.map((p) => p.id),
  ['p4', 'p2', 'p3', 'p1'],
)
// Égalité de date → départage par id décroissant.
const sameDay = [
  { id: 'a', gameId: 'catan', date: '2026-01-01', playerIds: [] },
  { id: 'b', gameId: 'azul', date: '2026-01-01', playerIds: [] },
]
assert.deepEqual(
  stats.sortPlaysDesc(sameDay).map((p) => p.id),
  ['b', 'a'],
)
console.log('OK : sortPlaysDesc (dates décroissantes, départage par id)')

// --- playerNames ------------------------------------------------------------
const state = {
  players: [
    { id: 'alice', name: 'Alice' },
    { id: 'bob', name: 'Bob' },
  ],
  plays: [],
}
assert.equal(stats.playerNames(state, plays[0]), 'Alice, Bob')
assert.equal(stats.playerNames(state, plays[3]), 'Alice')
assert.equal(
  stats.playerNames(state, { id: 'p9', gameId: 'catan', date: '2026-01-01', playerIds: ['carol'] }),
  '',
)
console.log('OK : playerNames (joueurs connus, joueur supprimé ignoré, solo)')
