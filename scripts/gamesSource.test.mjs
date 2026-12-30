import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/lib/gamesSource.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
})
const gamesSource = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)

const staticGames = [
  { id: 'mr-jack', name: 'Mr Jack', minPlayers: 2, maxPlayers: 2, durationMin: 30, minAge: 9, image: 'images/somy-mr-jack.jpg', description: '', sheetRank: 1 },
  { id: 'dobble', name: 'Dobble', minPlayers: 2, maxPlayers: 4, durationMin: 15, minAge: 3, image: 'images/somy-dobble.jpg', description: '', sheetRank: 2 },
]

const apiEntry = (slug, overrides = {}) => ({
  id: 1,
  name: 'Nom API',
  min: 2,
  max: 6,
  time: 45,
  age: 10,
  slug,
  image: `/images/somy-${slug}.jpg`,
  tags: ['famille'],
  description: 'Description API.',
  philibertPrice: 19.9,
  price: 5,
  images: [`/images/somy-${slug}.jpg`],
  videoUrl: null,
  ...overrides,
})

// decodeApiGames : payload valide indexée par slug
const decoded = gamesSource.decodeApiGames({ games: [apiEntry('mr-jack'), apiEntry('dobble', { description: null })] })
assert.equal(decoded.size, 2)
assert.equal(decoded.get('mr-jack').name, 'Nom API')
assert.equal(decoded.get('mr-jack').durationMin, 45)
assert.equal(decoded.get('dobble').description, '')
console.log('OK : payload API valide décodée et indexée par slug')

// decodeApiGames : payloads invalides rejetées (repli statique côté appelant)
for (const [label, payload] of [
  ['racine non objet', null],
  ['champ games absent', {}],
  ['games non liste', { games: {} }],
  ['entrée non objet', { games: [null] }],
  ['champ manquant', { games: [{ slug: 'mr-jack' }] }],
  ['type invalide', { games: [apiEntry('mr-jack', { min: '2' })] }],
  ['slug vide', { games: [apiEntry('')] }],
  ['slug dupliqué', { games: [apiEntry('mr-jack'), apiEntry('mr-jack')] }],
  ['liste vide', { games: [] }],
]) {
  assert.equal(gamesSource.decodeApiGames(payload), null, `payload ${label} devrait être rejetée`)
}
console.log('OK : payloads malformées rejetées')

// mergeGames : champs actualisés, id/ordre/sheetRank préservés, image absolue
const merged = gamesSource.mergeGames(staticGames, gamesSource.decodeApiGames({ games: [apiEntry('mr-jack', { name: 'Mr Jack (édition 2025)', max: 4, description: 'Duel d\u2019enquête.' })] }))
assert.equal(merged.length, 2)
assert.equal(merged[0].id, 'mr-jack')
assert.equal(merged[0].sheetRank, 1)
assert.equal(merged[0].name, 'Mr Jack (édition 2025)')
assert.equal(merged[0].maxPlayers, 4)
assert.equal(merged[0].image, 'https://somy.alwaysdata.net/boardgame/images/somy-mr-jack.jpg')
assert.equal(merged[0].description, 'Duel d\u2019enquête.')

// mergeGames : jeu absent de l'API -> données statiques inchangées
assert.deepEqual(merged[1], staticGames[1])
console.log('OK : enrichissement complet, repli par jeu, identités préservées')

// mergeGames : slug API inconnu ignoré sans erreur
const withUnknown = gamesSource.mergeGames(staticGames, gamesSource.decodeApiGames({ games: [apiEntry('mr-jack'), apiEntry('jeu-inconnu')] }))
assert.equal(withUnknown.length, 2)
assert.equal(withUnknown[1].name, 'Dobble')
console.log('OK : slug API inconnu ignoré')
