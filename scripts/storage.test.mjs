import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/lib/storage.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const storage = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

const validState = {
  players: [{ id: 'player-1', name: 'Alice' }],
  plays: [{ id: 'play-1', gameId: 'ancien-jeu', date: '2026-01-01', playerIds: ['player-1'] }],
}

assert.deepEqual(storage.decodeState(validState), { success: true, state: validState })
assert.deepEqual(storage.decodeState({ ...validState, revision: 2, updatedAt: 'metadata' }), {
  success: true,
  state: validState,
})
console.log('OK : état valide et ancien gameId conservé')

const invalidStates = [
  ['racine invalide', null],
  ['listes absentes', {}],
  ['champ racine inconnu', { ...validState, extra: true }],
  ['joueur invalide', { players: [null], plays: [] }],
  ['champ joueur inconnu', { players: [{ id: 'p1', name: 'Alice', extra: true }], plays: [] }],
  ['identifiant joueur dupliqué', { players: [{ id: 'p1', name: 'Alice' }, { id: 'p1', name: 'Bob' }], plays: [] }],
  ['partie invalide', { players: [], plays: [{ id: 7 }] }],
  ['joueur absent', { players: [], plays: [{ id: 'play-1', gameId: 'catan', date: '2026-01-01', playerIds: ['p1'] }] }],
  ['joueur dupliqué dans une partie', { ...validState, plays: [{ ...validState.plays[0], playerIds: ['player-1', 'player-1'] }] }],
  ['identifiant partie dupliqué', { ...validState, plays: [validState.plays[0], validState.plays[0]] }],
  ['format de date invalide', { ...validState, plays: [{ ...validState.plays[0], date: '01/01/2026' }] }],
  ['jour calendaire impossible', { ...validState, plays: [{ ...validState.plays[0], date: '2026-02-31' }] }],
  ['mois impossible', { ...validState, plays: [{ ...validState.plays[0], date: '2026-13-40' }] }],
  ['année non bissextile', { ...validState, plays: [{ ...validState.plays[0], date: '2026-02-29' }] }],
]

for (const [label, value] of invalidStates) {
  assert.equal(storage.decodeState(value).success, false, label)
}
console.log(`OK : ${invalidStates.length} états invalides refusés sans filtrage silencieux`)

const values = new Map()
globalThis.localStorage = {
  getItem(key) {
    return values.has(key) ? values.get(key) : null
  },
  setItem(key, value) {
    values.set(key, String(value))
  },
}

assert.equal(storage.loadLegacyState().status, 'missing')
values.set('boardgame-selecter:v1', '{json invalide')
assert.equal(storage.loadLegacyState().status, 'invalid')
console.log('OK : cache absent et JSON local invalide distingués')

const legacyRaw = JSON.stringify(validState)
values.set('boardgame-selecter:v1', legacyRaw)
storage.saveCachedState({ players: [], plays: [] })
assert.equal(values.get('boardgame-selecter:v1'), legacyRaw)
assert.equal(storage.loadLegacyState().status, 'valid')
assert.deepEqual(storage.loadCachedState().state, { players: [], plays: [] })
console.log('OK : migration legacy préservée et cache cloud séparé')

storage.saveImportBackup(validState)
const backup = JSON.parse(values.get('boardgame-selecter:pre-import-backup:v1'))
assert.deepEqual(backup.state, validState)
assert.equal(typeof backup.savedAt, 'string')
console.log('OK : copie de secours pré-import conservée')

console.log('Tous les tests de stockage sont passés.')
