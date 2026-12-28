import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/lib/stateUpdates.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const { appendPlay } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

const current = {
  players: [{ id: 'player-1', name: 'Alice' }],
  plays: [],
}
const input = {
  playId: 'play-1',
  gameId: 'catan',
  date: '2026-01-01',
  playerIds: ['player-1', 'player-1'],
  candidates: [
    { id: 'candidate-1', name: 'Alice' },
    { id: 'player-2', name: 'Bob' },
    { id: 'candidate-2', name: 'bob' },
  ],
}

const next = appendPlay(current, input)
assert.deepEqual(next.players, [
  { id: 'player-1', name: 'Alice' },
  { id: 'player-2', name: 'Bob' },
])
assert.deepEqual(next.plays, [
  { id: 'play-1', gameId: 'catan', date: '2026-01-01', playerIds: ['player-1', 'player-2'] },
])
console.log('OK : participants et homonymes dédupliqués')

assert.strictEqual(appendPlay(next, input), next)
console.log('OK : partie existante idempotente')

assert.throws(
  () => appendPlay(current, { ...input, playerIds: ['player-supprime'] }),
  (error) => error?.code === 'concurrent-modification',
)
assert.deepEqual(current.plays, [])
console.log('OK : participant supprimé refusé sans enregistrement partiel')

console.log('Tous les tests de mise à jour sont passés.')
